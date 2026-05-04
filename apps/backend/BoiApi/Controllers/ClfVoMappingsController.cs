using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FundManagementAPI.Data;
using FundManagementAPI.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Extensions.Logging;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using System;
using FundManagementAPI.Dtos;

namespace FundManagementAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]  // All endpoints require JWT authentication
    public class ClfVoMappingsController : ControllerBase
    {
        private readonly FundManagementContext _context;
        private readonly ILogger<ClfVoMappingsController> _logger;

        public ClfVoMappingsController(
            FundManagementContext context,
            ILogger<ClfVoMappingsController> logger)
        {
            _context = context;
            _logger = logger;
        }

        // GET: api/ClfVoMappings
        [HttpGet]
        [ProducesResponseType(typeof(PagedResult<ClfVoMappingDto>), StatusCodes.Status200OK)]
        public async Task<ActionResult<PagedResult<ClfVoMappingDto>>> GetClfVoMappings(
    [FromQuery] int pageNumber = 1,
    [FromQuery] int pageSize = 100)
        {
            const int MaxPageSize = 200;
            pageNumber = pageNumber < 1 ? 1 : pageNumber;
            pageSize = pageSize < 1 ? 50 : (pageSize > MaxPageSize ? MaxPageSize : pageSize);

            var baseQuery = _context.ClfVoMappings
                .AsNoTracking()
                .Where(m => !m.is_deleted);

            var total = await baseQuery.CountAsync();

            var items = await baseQuery
                .OrderBy(m => m.mapping_id)
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .Select(m => new ClfVoMappingDto(
                    m.mapping_id, m.clf_code, m.vo_code, m.created_at, m.updated_at, m.is_deleted
                ))
                .ToListAsync();

            return Ok(new PagedResult<ClfVoMappingDto>(items, total, pageNumber, pageSize));
        }

        // GET: api/ClfVoMappings/5
        [HttpGet("{id}")]
        public async Task<ActionResult<ClfVoMapping>> GetClfVoMapping(int id)
        {
            _logger.LogInformation("Fetching CLF-VO mapping ID={Id}", id);
            var mapping = await _context.ClfVoMappings.FindAsync(id);
            if (mapping == null || mapping.is_deleted)
            {
                _logger.LogWarning("Mapping not found or deleted: ID={Id}", id);
                return NotFound();
            }

            _logger.LogInformation("Found mapping: ID={Id}, CLF_ID={ClfId}, VO_ID={VoId}",
                id, mapping.clf_code, mapping.vo_code);
            return mapping;
        }

        // POST: api/ClfVoMappings
        [HttpPost]
        public async Task<ActionResult<ClfVoMapping>> PostClfVoMapping(ClfVoMapping mapping)
        {
            _logger.LogInformation("Creating new CLF-VO mapping: CLF_ID={ClfId}, VO_ID={VoId}",
                mapping.clf_code, mapping.vo_code);
            try
            {
                mapping.created_at = DateTime.UtcNow;
                mapping.updated_at = DateTime.UtcNow;
                _context.ClfVoMappings.Add(mapping);
                await _context.SaveChangesAsync();

                _logger.LogInformation("Created mapping ID={Id}", mapping.mapping_id);
                return CreatedAtAction(nameof(GetClfVoMapping), new { id = mapping.mapping_id }, mapping);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating mapping for CLF_ID={ClfId}, VO_ID={VoId}",
                    mapping.clf_code, mapping.vo_code);
                throw;
            }
        }

        // PUT: api/ClfVoMappings/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutClfVoMapping(int id, ClfVoMapping mapping)
        {
            if (id != mapping.mapping_id)
            {
                _logger.LogWarning("PUT mismatch: URL ID={UrlId}, Body ID={BodyId}", id, mapping.mapping_id);
                return BadRequest();
            }

            _logger.LogInformation("Updating CLF-VO mapping ID={Id}", id);
            mapping.updated_at = DateTime.UtcNow;
            _context.Entry(mapping).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
                _logger.LogInformation("Updated mapping ID={Id}", id);
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!ClfVoMappingExists(id))
                {
                    _logger.LogWarning("Mapping not found for update: ID={Id}", id);
                    return NotFound();
                }
                _logger.LogError("Concurrency error updating mapping ID={Id}", id);
                throw;
            }

            return NoContent();
        }

        // GOOD: numeric param, numeric comparison
        [HttpGet("by-clf/{clfCode}")]
        public async Task<IActionResult> GetByClf(long clfCode, [FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 2000)
        {
            pageNumber = Math.Max(1, pageNumber);
            pageSize = Math.Clamp(pageSize, 1, 5000);

            var query = _context.ClfVoMappings
                .AsNoTracking()
                .Where(m => !m.is_deleted && m.clf_code.HasValue && m.clf_code.Value == clfCode);

            var total = await query.CountAsync();
            var items = await query
                .OrderBy(m => m.mapping_id)
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .Select(m => new ClfVoMappingDto(
                    m.mapping_id, m.clf_code, m.vo_code, m.created_at, m.updated_at, m.is_deleted
                ))
                .ToListAsync();

            return Ok(new PagedResult<ClfVoMappingDto>(items, total, pageNumber, pageSize));
        }

        [HttpGet("by-vo/{voCode}")]
        public async Task<IActionResult> GetByVo(long voCode, [FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 2000)
        {
            var query = _context.ClfVoMappings
                .AsNoTracking()
                .Where(m => !m.is_deleted && m.vo_code.HasValue && m.vo_code.Value == voCode);

            var total = await query.CountAsync();
            var items = await query
                .OrderBy(m => m.mapping_id)
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .Select(m => new ClfVoMappingDto(
                    m.mapping_id, m.clf_code, m.vo_code, m.created_at, m.updated_at, m.is_deleted
                ))
                .ToListAsync();

            return Ok(new PagedResult<ClfVoMappingDto>(items, total, pageNumber, pageSize));
        }






        // DELETE: api/ClfVoMappings/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteClfVoMapping(int id)
        {
            _logger.LogInformation("Deleting (soft) CLF-VO mapping ID={Id}", id);
            var mapping = await _context.ClfVoMappings.FindAsync(id);
            if (mapping == null)
            {
                _logger.LogWarning("Mapping not found for delete: ID={Id}", id);
                return NotFound();
            }

            mapping.is_deleted = true;
            mapping.updated_at = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            _logger.LogInformation("Soft-deleted mapping ID={Id}", id);
            return NoContent();
        }

        private bool ClfVoMappingExists(int id)
        {
            return _context.ClfVoMappings.Any(m => m.mapping_id == id);
        }
    }
}
