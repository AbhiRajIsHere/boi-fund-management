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

namespace FundManagementAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]  // All endpoints require JWT authentication
    public class ClfUserMappingsController : ControllerBase
    {
        private readonly FundManagementContext _context;
        private readonly ILogger<ClfUserMappingsController> _logger;

        public ClfUserMappingsController(
            FundManagementContext context,
            ILogger<ClfUserMappingsController> logger)
        {
            _context = context;
            _logger = logger;
        }

        // GET: api/ClfUserMappings
        [HttpGet]
        public async Task<ActionResult<IEnumerable<ClfUserMapping>>> GetClfUserMappings()
        {
            _logger.LogInformation("Fetching all CLF-User mappings");
            var list = await _context.ClfUserMappings.Where(m => !m.is_deleted).ToListAsync();
            _logger.LogInformation("Returned {Count} mappings", list.Count);
            return list;
        }

        // GET: api/ClfUserMappings/{id}
        [HttpGet("{id}")]
        public async Task<ActionResult<ClfUserMapping>> GetClfUserMapping(int id)
        {
            _logger.LogInformation("Fetching CLF-User mapping ID={Id}", id);
            var mapping = await _context.ClfUserMappings.FindAsync(id);
            if (mapping == null || mapping.is_deleted)
            {
                _logger.LogWarning("Mapping not found or deleted: ID={Id}", id);
                return NotFound();
            }
            _logger.LogInformation("Found mapping: ID={Id}, CLF_ID={ClfId}, UserID={UserId}",
                id, mapping.clf_id, mapping.user_id);
            return mapping;
        }

        // GET: api/ClfUserMappings/byclf/{clfId}
        [HttpGet("byclf/{clfId}")]
        public async Task<ActionResult<IEnumerable<ClfUserMapping>>> GetMappingsByClf(int clfId)
        {
            _logger.LogInformation("Fetching mappings for CLF_ID={ClfId}", clfId);
            var mappings = await _context.ClfUserMappings
                .Where(m => m.clf_id == clfId && !m.is_deleted)
                .ToListAsync();

            if (mappings == null || mappings.Count == 0)
            {
                _logger.LogWarning("No mappings found for CLF_ID={ClfId}", clfId);
                return NotFound();
            }

            _logger.LogInformation("Found {Count} mappings for CLF_ID={ClfId}", mappings.Count, clfId);
            return mappings;
        }

        // GET: api/ClfUserMappings/byuser/{userId}
        [HttpGet("byuser/{userId}")]
        public async Task<ActionResult<IEnumerable<ClfUserMapping>>> GetMappingsByUser(int userId)
        {
            _logger.LogInformation("Fetching mappings for UserID={UserId}", userId);
            var mappings = await _context.ClfUserMappings
                .Where(m => m.user_id == userId && !m.is_deleted)
                .ToListAsync();

            if (mappings == null || mappings.Count == 0)
            {
                _logger.LogWarning("No mappings found for UserID={UserId}", userId);
                return NotFound();
            }

            _logger.LogInformation("Found {Count} mappings for UserID={UserId}", mappings.Count, userId);
            return mappings;
        }

        // POST: api/ClfUserMappings
        [HttpPost]
        public async Task<ActionResult<ClfUserMapping>> PostClfUserMapping(ClfUserMapping mapping)
        {
            _logger.LogInformation("Creating new CLF-User mapping: CLF_ID={ClfId}, UserID={UserId}",
                mapping.clf_id, mapping.user_id);
            try
            {
                mapping.created_at = DateTime.UtcNow;
                mapping.updated_at = DateTime.UtcNow;
                _context.ClfUserMappings.Add(mapping);
                await _context.SaveChangesAsync();

                _logger.LogInformation("Created mapping ID={Id}", mapping.mapping_id);
                return CreatedAtAction(nameof(GetClfUserMapping),
                                       new { id = mapping.mapping_id },
                                       mapping);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex,
                    "Error creating mapping for CLF_ID={ClfId}, UserID={UserId}",
                    mapping.clf_id, mapping.user_id);
                throw;
            }
        }

        // PUT: api/ClfUserMappings/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> PutClfUserMapping(int id, ClfUserMapping mapping)
        {
            if (id != mapping.mapping_id)
            {
                _logger.LogWarning("PUT mismatch: URL ID={UrlId}, Body ID={BodyId}", id, mapping.mapping_id);
                return BadRequest();
            }

            _logger.LogInformation("Updating mapping ID={Id}", id);
            mapping.updated_at = DateTime.UtcNow;
            _context.Entry(mapping).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
                _logger.LogInformation("Updated mapping ID={Id}", id);
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.ClfUserMappings.Any(m => m.mapping_id == id))
                {
                    _logger.LogWarning("Mapping not found for update: ID={Id}", id);
                    return NotFound();
                }
                _logger.LogError("Concurrency error updating mapping ID={Id}", id);
                throw;
            }

            return NoContent();
        }

        // DELETE: api/ClfUserMappings/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteClfUserMapping(int id)
        {
            _logger.LogInformation("Deleting (soft) mapping ID={Id}", id);
            var mapping = await _context.ClfUserMappings.FindAsync(id);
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
    }
}
