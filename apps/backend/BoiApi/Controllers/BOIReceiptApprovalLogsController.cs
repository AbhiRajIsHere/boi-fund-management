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
    [Authorize]  // Require JWT on all endpoints
    public class BOIReceiptApprovalLogsController : ControllerBase
    {
        private readonly FundManagementContext _context;

        public BOIReceiptApprovalLogsController(FundManagementContext context)
        {
            _context = context;
        }

        // GET: api/BOIReceiptApprovalLogs
        [HttpGet]
        public async Task<ActionResult<IEnumerable<BOIReceiptApprovalLog>>> GetAll()
        {
            return await _context.BOIReceiptApprovalLogs
                .Where(l => !l.is_deleted)
                .ToListAsync();
        }

        // GET: api/BOIReceiptApprovalLogs/5
        [HttpGet("{id}")]
        public async Task<ActionResult<BOIReceiptApprovalLog>> GetById(int id)
        {
            var log = await _context.BOIReceiptApprovalLogs.FindAsync(id);
            if (log == null || log.is_deleted) return NotFound();
            return log;
        }

        // GET: api/BOIReceiptApprovalLogs/byreceipt/10
        [HttpGet("byreceipt/{receiptId}")]
        public async Task<ActionResult<IEnumerable<BOIReceiptApprovalLog>>> GetByReceipt(int receiptId)
        {
            var logs = await _context.BOIReceiptApprovalLogs
                .Where(l => l.receipt_id == receiptId && !l.is_deleted)
                .ToListAsync();
            if (logs == null || logs.Count == 0) return NotFound();
            return logs;
        }

        // POST: api/BOIReceiptApprovalLogs
        [HttpPost]
        public async Task<ActionResult<BOIReceiptApprovalLog>> Create(BOIReceiptApprovalLog log)
        {
            log.created_at = DateTime.UtcNow;
            log.updated_at = DateTime.UtcNow;
            _context.BOIReceiptApprovalLogs.Add(log);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetById), new { id = log.approval_id }, log);
        }

        // PUT: api/BOIReceiptApprovalLogs/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, BOIReceiptApprovalLog log)
        {
            if (id != log.approval_id) return BadRequest();
            log.updated_at = DateTime.UtcNow;
            _context.Entry(log).State = EntityState.Modified;
            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.BOIReceiptApprovalLogs.Any(l => l.approval_id == id))
                    return NotFound();
                throw;
            }
            return NoContent();
        }

        // DELETE: api/BOIReceiptApprovalLogs/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var log = await _context.BOIReceiptApprovalLogs.FindAsync(id);
            if (log == null) return NotFound();
            log.is_deleted = true;
            log.updated_at = DateTime.UtcNow;
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
