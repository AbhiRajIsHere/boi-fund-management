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
    public class SystemAuditLogsController : ControllerBase
    {
        private readonly FundManagementContext _context;

        public SystemAuditLogsController(FundManagementContext context)
        {
            _context = context;
        }

        // GET: api/SystemAuditLogs
        [HttpGet]
        public async Task<ActionResult<IEnumerable<SystemAuditLog>>> GetSystemAuditLogs()
        {
            return await _context.SystemAuditLogs.Where(log => !log.is_deleted).ToListAsync();
        }

        // GET: api/SystemAuditLogs/5
        [HttpGet("{id}")]
        public async Task<ActionResult<SystemAuditLog>> GetSystemAuditLog(int id)
        {
            var auditLog = await _context.SystemAuditLogs.FindAsync(id);
            if (auditLog == null || auditLog.is_deleted)
            {
                return NotFound();
            }
            return auditLog;
        }

        // POST: api/SystemAuditLogs
        [HttpPost]
        public async Task<ActionResult<SystemAuditLog>> PostSystemAuditLog(SystemAuditLog auditLog)
        {
            auditLog.created_at = DateTime.UtcNow;
            auditLog.updated_at = DateTime.UtcNow;
            _context.SystemAuditLogs.Add(auditLog);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetSystemAuditLog), new { id = auditLog.log_id }, auditLog);
        }

        // PUT: api/SystemAuditLogs/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutSystemAuditLog(int id, SystemAuditLog auditLog)
        {
            if (id != auditLog.log_id)
            {
                return BadRequest();
            }

            auditLog.updated_at = DateTime.UtcNow;
            _context.Entry(auditLog).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!SystemAuditLogExists(id))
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

        // DELETE: api/SystemAuditLogs/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteSystemAuditLog(int id)
        {
            var auditLog = await _context.SystemAuditLogs.FindAsync(id);
            if (auditLog == null)
            {
                return NotFound();
            }
            // Soft delete: mark as deleted
            auditLog.is_deleted = true;
            auditLog.updated_at = DateTime.UtcNow;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        private bool SystemAuditLogExists(int id)
        {
            return _context.SystemAuditLogs.Any(log => log.log_id == id);
        }
    }
}
