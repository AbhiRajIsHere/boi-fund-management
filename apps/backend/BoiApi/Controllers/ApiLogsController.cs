using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FundManagementAPI.Data;
using FundManagementAPI.Models;
using Microsoft.AspNetCore.Authorization;
using System.Threading.Tasks;
using System.Linq;
using System.Collections.Generic;
using System;

namespace FundManagementAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]  // All endpoints require JWT authentication
    public class ApiLogsController : ControllerBase
    {
        private readonly FundManagementContext _context;

        public ApiLogsController(FundManagementContext context)
        {
            _context = context;
        }

        // GET: api/ApiLogs
        [HttpGet]
        public async Task<ActionResult<IEnumerable<ApiLog>>> GetApiLogs()
        {
            return await _context.ApiLogs.Where(a => !a.is_deleted).ToListAsync();
        }

        // GET: api/ApiLogs/5
        [HttpGet("{id}")]
        public async Task<ActionResult<ApiLog>> GetApiLog(int id)
        {
            var apiLog = await _context.ApiLogs.FindAsync(id);
            if (apiLog == null || apiLog.is_deleted)
            {
                return NotFound();
            }
            return apiLog;
        }

        // POST: api/ApiLogs
        [HttpPost]
        public async Task<ActionResult<ApiLog>> PostApiLog(ApiLog apiLog)
        {
            apiLog.created_at = DateTime.UtcNow;
            apiLog.updated_at = DateTime.UtcNow;
            _context.ApiLogs.Add(apiLog);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetApiLog), new { id = apiLog.api_call_id }, apiLog);
        }

        // PUT: api/ApiLogs/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutApiLog(int id, ApiLog apiLog)
        {
            if (id != apiLog.api_call_id)
            {
                return BadRequest();
            }

            apiLog.updated_at = DateTime.UtcNow;
            _context.Entry(apiLog).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!ApiLogExists(id))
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

        // DELETE: api/ApiLogs/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteApiLog(int id)
        {
            var apiLog = await _context.ApiLogs.FindAsync(id);
            if (apiLog == null)
            {
                return NotFound();
            }
            // Soft delete: mark as deleted
            apiLog.is_deleted = true;
            apiLog.updated_at = DateTime.UtcNow;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        private bool ApiLogExists(int id)
        {
            return _context.ApiLogs.Any(a => a.api_call_id == id);
        }
    }
}
