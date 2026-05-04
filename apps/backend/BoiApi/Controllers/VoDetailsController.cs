using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FundManagementAPI.Data;
using FundManagementAPI.Models;
using Microsoft.AspNetCore.Authorization;
using System.Threading.Tasks;
using System.Linq;
using System.Collections.Generic;
using System;
using FundManagementAPI.Dtos;

namespace FundManagementAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
      // All endpoints require JWT authentication
    public class VoDetailsController : ControllerBase
    {
        private readonly FundManagementContext _context;

        private readonly ILogger<VoDetailsController> _logger;

        public VoDetailsController(FundManagementContext context, ILogger<VoDetailsController> logger)
        {
            _context = context;
            _logger = logger;
        }

        // GET: api/VoDetails
        // VoDetailsController.GetVoDetails (paged)
        // GET: api/VoDetails
        // VoDetailsController.cs (only the GET changed)
        [HttpGet]
        // VoDetailsController.cs
        [HttpGet]
        public async Task<ActionResult<PagedResult<VoListDto>>> GetVoDetails(
    [FromQuery] int pageNumber = 1,
    [FromQuery] int pageSize = 1000,
    [FromQuery] bool all = false,
    [FromQuery] string? q = null
)
        {
            try
            {
                const int MaxPageSize = 20000;
                pageNumber = Math.Max(1, pageNumber);
                pageSize = Math.Clamp(pageSize, 1, MaxPageSize);

                // base query (no client eval, no null deref)
                var baseQuery = _context.VoDetails
                    .AsNoTracking()
                    .Where(v => !v.is_deleted);

                // optional server-side search (null-safe, index friendly if you add indexes)
                if (!string.IsNullOrWhiteSpace(q))
                {
                    var term = $"%{q.Trim()}%";
                    baseQuery = baseQuery.Where(v =>
                        (v.vo_name != null && EF.Functions.Like(v.vo_name, term)) ||
                        (v.email != null && EF.Functions.Like(v.email, term)) ||
                        (v.contact_number != null && EF.Functions.Like(v.contact_number, term)) ||
                        // vo_code can be numeric; cast to string safely in SQL
                        EF.Functions.Like(EF.Functions.Collate(v.vo_code.ToString(), "Latin1_General_CI_AI"), term)
                    );
                }

                var total = await baseQuery.CountAsync();

                if (all)
                {
                    pageNumber = 1;
                    pageSize = Math.Max(total, 1);
                }

                // project with subquery for latest clf_id by code->code mapping
                var query = baseQuery
                    .OrderBy(v => v.vo_id)
                    .Skip((pageNumber - 1) * pageSize)
                    .Take(pageSize)
                    .Select(v => new VoListDto(
                        v.vo_id,
                        v.vo_name,
                        v.vo_code,
                        v.address_line1,
                        v.address_line2,
                        v.state_id,
                        v.city_id,
                        v.pincode,
                        v.contact_person_name,
                        v.contact_number,
                        v.email,
                        v.bank_name,
                        v.bank_account_number,
                        v.ifsc_code,
                        v.activation_status,
                        // 👇 latest clf_id for this vo_code via code->code mapping
                        (
                            from m in _context.ClfVoMappings
                            join c in _context.ClfDetails on m.clf_code equals c.clf_code
                            where !m.is_deleted && !c.is_deleted && m.vo_code == v.vo_code
                            orderby m.updated_at descending
                            select (int?)c.clf_id
                        ).FirstOrDefault()
                    ));

                var items = await query.ToListAsync();

                return Ok(new PagedResult<VoListDto>(items, total, pageNumber, pageSize));
            }
            catch (Exception ex)
            {
                // Log full details server-side
                _logger.LogError(ex, "GetVoDetails failed: pn={PageNumber}, ps={PageSize}, all={All}, q={Q}", pageNumber, pageSize, all, q);
                // Return a debuggable problem response so FE doesn't just see "Unknown Error"
                return Problem(
                    detail: ex.Message,
                    title: "Internal Server Error in GetVoDetails",
                    statusCode: StatusCodes.Status500InternalServerError);
            }
        }










        // GET: api/VoDetails/5
        [HttpGet("{id}")]
        public async Task<ActionResult<VO_Detail>> GetVoDetail(int id)
        {
            _logger.LogInformation("Fetching VO detail for ID: {Id}", id);

            var voDetail = await _context.VoDetails.FindAsync(id);

            if (voDetail == null || voDetail.is_deleted)
            {
                _logger.LogWarning("VO detail not found or is deleted for ID: {Id}", id);
                return NotFound();
            }

            _logger.LogInformation("VO detail retrieved for ID: {Id}", id);
            return voDetail;
        }


        // POST: api/VoDetails
        [HttpPost]
        public async Task<ActionResult<VO_Detail>> PostVoDetail(VO_Detail voDetail)
        {
            _logger.LogInformation("Creating new VO record for: {VOName}", voDetail.vo_name);
            try
            {
                voDetail.created_at = DateTime.UtcNow;
                voDetail.updated_at = DateTime.UtcNow;
                _context.VoDetails.Add(voDetail);
                await _context.SaveChangesAsync();

                _logger.LogInformation("VO record created with ID: {Id}", voDetail.vo_id);
                return CreatedAtAction(nameof(GetVoDetail), new { id = voDetail.vo_id }, voDetail);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error occurred while creating VO record");
                return StatusCode(500, "Internal server error: " + ex.Message);
            }
        }

        // PUT: api/VoDetails/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutVoDetail(int id, VO_Detail voDetail)
        {
            if (id != voDetail.vo_id)
            {
                _logger.LogWarning("Mismatched VO ID on update: URL ID {Id}, Body ID {BodyId}", id, voDetail.vo_id);
                return BadRequest();
            }

            voDetail.updated_at = DateTime.UtcNow;
            _context.Entry(voDetail).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
                _logger.LogInformation("VO record updated for ID: {Id}", id);
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!VoDetailExists(id))
                {
                    _logger.LogWarning("VO record not found for update: ID {Id}", id);
                    return NotFound();
                }
                else
                {
                    throw;
                }
            }

            return NoContent();
        }


        // DELETE: api/VoDetails/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteVoDetail(int id)
        {
            var voDetail = await _context.VoDetails.FindAsync(id);
            if (voDetail == null)
            {
                _logger.LogWarning("VO record not found for delete: ID {Id}", id);
                return NotFound();
            }

            voDetail.is_deleted = true;
            voDetail.updated_at = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            _logger.LogInformation("VO record soft-deleted: ID {Id}", id);
            return NoContent();
        }


        private bool VoDetailExists(int id)
        {
            return _context.VoDetails.Any(v => v.vo_id == id);
        }
    }
}
