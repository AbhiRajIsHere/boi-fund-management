using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FundManagementAPI.Data;
using FundManagementAPI.Models;
using Microsoft.AspNetCore.Authorization;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using System;

namespace FundManagementAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]  // All endpoints require JWT authentication
    public class ClfDetailsController : ControllerBase
    {
        private readonly FundManagementContext _context;

        public ClfDetailsController(FundManagementContext context)
        {
            _context = context;
        }

        // GET: api/ClfDetails
        [HttpGet]
        public async Task<ActionResult<IEnumerable<ClfDetail>>> GetClfDetails()
        {
            // Eager load City and State to include their names in the response
            return await _context.ClfDetails
                                 .Include(c => c.City)   // This loads the related City object
                                 .Include(c => c.State)  // This loads the related State object
                                 .Where(c => !c.is_deleted)
                                 .ToListAsync();
        }


        // GET: api/ClfDetails/5
        [HttpGet("{id}")]
        public async Task<ActionResult<ClfDetail>> GetClfDetail(int id)
        {
            // Eager load City and State
            var clfDetail = await _context.ClfDetails
                                         .Include(c => c.City)
                                         .Include(c => c.State)
                                         .FirstOrDefaultAsync(c => c.clf_id == id);

            if (clfDetail == null || clfDetail.is_deleted)
            {
                return NotFound();
            }
            return clfDetail;
        }

        [HttpPost]
        public async Task<ActionResult<ClfDetail>> PostClfDetail([FromBody] ClfDetail clfDetail)
        {
            try
            {
                // Set creation/update dates
                clfDetail.created_at = DateTime.UtcNow;
                clfDetail.updated_at = DateTime.UtcNow;
                clfDetail.is_deleted = false; // Ensure it's not deleted on creation
                clfDetail.activation_status = "Active"; // Default as per frontend logic

                _context.ClfDetails.Add(clfDetail);
                await _context.SaveChangesAsync();

                // Load navigation properties for the response, so the UI can display names immediately
                await _context.Entry(clfDetail).Reference(c => c.City).LoadAsync();
                await _context.Entry(clfDetail).Reference(c => c.State).LoadAsync();


                return CreatedAtAction(nameof(GetClfDetail), new { id = clfDetail.clf_id }, clfDetail);
            }
            catch (Exception ex)
            {
                // Log the exception or return it for debugging
                return StatusCode(500, new
                {
                    message = "❌ Internal server error while saving CLF.",
                    error = ex.Message,
                    innerException = ex.InnerException?.Message,
                    stackTrace = ex.StackTrace // For detailed debugging
                });
            }
        }


        // PUT: api/ClfDetails/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutClfDetail(int id, ClfDetail clfDetail)
        {
            if (id != clfDetail.clf_id)
            {
                return BadRequest();
            }

            // Ensure the entity to update exists and is not deleted
            var existingClf = await _context.ClfDetails.AsNoTracking().FirstOrDefaultAsync(c => c.clf_id == id && !c.is_deleted);
            if (existingClf == null)
            {
                return NotFound("CLF not found or is deleted.");
            }

            // Important: Preserve original created_at and other non-updated fields
            clfDetail.created_at = existingClf.created_at;
            clfDetail.updated_at = DateTime.UtcNow;
            clfDetail.is_deleted = existingClf.is_deleted; // Maintain soft delete status

            _context.Entry(clfDetail).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!ClfDetailExists(id))
                {
                    return NotFound();
                }
                else
                {
                    throw;
                }
            }
            return NoContent();
        }

        // DELETE: api/ClfDetails/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteClfDetail(int id)
        {
            var clfDetail = await _context.ClfDetails.FindAsync(id);
            if (clfDetail == null)
            {
                return NotFound();
            }
            // Soft delete: mark as deleted
            clfDetail.is_deleted = true;
            clfDetail.updated_at = DateTime.UtcNow;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        private bool ClfDetailExists(int id)
        {
            return _context.ClfDetails.Any(c => c.clf_id == id && !c.is_deleted);
        }
    }
}