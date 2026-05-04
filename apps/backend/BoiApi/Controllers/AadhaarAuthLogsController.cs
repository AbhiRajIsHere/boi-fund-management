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
    public class AadhaarAuthLogsController : ControllerBase
    {
        private readonly FundManagementContext _context;

        public AadhaarAuthLogsController(FundManagementContext context)
        {
            _context = context;
        }

        // GET: api/AadhaarAuthLogs
        [HttpGet]
        public async Task<ActionResult<IEnumerable<AadhaarAuthLog>>> GetAadhaarAuthLogs()
        {
            return await _context.AadhaarAuthLogs.Where(a => !a.is_deleted).ToListAsync();
        }

        // GET: api/AadhaarAuthLogs/5
        [HttpGet("{id}")]
        public async Task<ActionResult<AadhaarAuthLog>> GetAadhaarAuthLog(int id)
        {
            var log = await _context.AadhaarAuthLogs.FindAsync(id);
            if (log == null || log.is_deleted)
            {
                return NotFound();
            }
            return log;
        }

        // POST: api/AadhaarAuthLogs
        [HttpPost]
        public async Task<ActionResult<AadhaarAuthLog>> PostAadhaarAuthLog(AadhaarAuthLog log)
        {
            log.created_at = DateTime.UtcNow;
            log.updated_at = DateTime.UtcNow;
            _context.AadhaarAuthLogs.Add(log);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetAadhaarAuthLog), new { id = log.auth_id }, log);
        }

        // PUT: api/AadhaarAuthLogs/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutAadhaarAuthLog(int id, AadhaarAuthLog log)
        {
            if (id != log.auth_id)
            {
                return BadRequest();
            }

            log.updated_at = DateTime.UtcNow;
            _context.Entry(log).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!AadhaarAuthLogExists(id))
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

        // DELETE: api/AadhaarAuthLogs/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteAadhaarAuthLog(int id)
        {
            var log = await _context.AadhaarAuthLogs.FindAsync(id);
            if (log == null)
            {
                return NotFound();
            }
            // Soft delete: mark as deleted
            log.is_deleted = true;
            log.updated_at = DateTime.UtcNow;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        private bool AadhaarAuthLogExists(int id)
        {
            return _context.AadhaarAuthLogs.Any(a => a.auth_id == id);
        }
    }
}
