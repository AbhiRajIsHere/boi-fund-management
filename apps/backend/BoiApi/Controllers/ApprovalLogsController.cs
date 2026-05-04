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
    [Authorize] // All endpoints require JWT authentication
    public class ApprovalLogsController : ControllerBase
    {
        private readonly FundManagementContext _context;
        private readonly ILogger<ApprovalLogsController> _logger;

        public ApprovalLogsController(
            FundManagementContext context,
            ILogger<ApprovalLogsController> logger)
        {
            _context = context;
            _logger = logger;
        }

        // GET: api/ApprovalLogs
        [HttpGet]
        public async Task<ActionResult<IEnumerable<ApprovalLog>>> GetApprovalLogs()
        {
            _logger.LogInformation("Fetching all approval logs");
            var list = await _context.ApprovalLogs
                                     .Where(a => !a.is_deleted)
                                     .ToListAsync();
            _logger.LogInformation("Returned {Count} approval logs", list.Count);
            return list;
        }

        // GET: api/ApprovalLogs/5
        [HttpGet("{id}")]
        public async Task<ActionResult<ApprovalLog>> GetApprovalLog(int id)
        {
            _logger.LogInformation("Fetching approval log ID={Id}", id);
            var approvalLog = await _context.ApprovalLogs.FindAsync(id);
            if (approvalLog == null || approvalLog.is_deleted)
            {
                _logger.LogWarning("Approval log not found or deleted: ID={Id}", id);
                return NotFound();
            }
            _logger.LogInformation("Found approval log: ID={Id}, TransactionID={TxId}, Process={Process}",
                id, approvalLog.transaction_id, approvalLog.process);
            return approvalLog;
        }

        // POST: api/ApprovalLogs
        [HttpPost]
        public async Task<ActionResult<ApprovalLog>> PostApprovalLog(ApprovalLog approvalLog)
        {
            _logger.LogInformation("Creating approval log for TransactionID={TxId}, Process={Process}",
                approvalLog.transaction_id, approvalLog.process);
            approvalLog.created_at = DateTime.Now;
            approvalLog.updated_at = DateTime.Now;
            if (approvalLog.approved_at == default)
                approvalLog.approved_at = DateTime.Now;

            _context.ApprovalLogs.Add(approvalLog);
            await _context.SaveChangesAsync();

            _logger.LogInformation("Created approval log ID={Id}", approvalLog.approval_id);
            return CreatedAtAction(nameof(GetApprovalLog),
                                   new { id = approvalLog.approval_id },
                                   approvalLog);
        }

        // GET: api/ApprovalLogs/bytransaction/{transactionId}
        [HttpGet("bytransaction/{transactionId}")]
        public async Task<ActionResult<IEnumerable<ApprovalLog>>> GetApprovalLogsByTransactionId(int transactionId)
        {
            _logger.LogInformation("Fetching approval logs for TransactionID={TxId}", transactionId);
            var logs = await _context.ApprovalLogs
                .Where(a => a.transaction_id == transactionId && !a.is_deleted)
                .ToListAsync();

            if (logs == null || logs.Count == 0)
            {
                _logger.LogWarning("No approval logs found for TransactionID={TxId}", transactionId);
                return NotFound();
            }

            _logger.LogInformation("Found {Count} approval logs for TransactionID={TxId}", logs.Count, transactionId);
            return logs;
        }

        // PUT: api/ApprovalLogs/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutApprovalLog(int id, ApprovalLog approvalLog)
        {
            if (id != approvalLog.approval_id)
            {
                _logger.LogWarning("PUT mismatch: URL ID={UrlId}, Body ID={BodyId}", id, approvalLog.approval_id);
                return BadRequest();
            }

            _logger.LogInformation("Updating approval log ID={Id}", id);
            approvalLog.updated_at = DateTime.Now;
            _context.Entry(approvalLog).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
                _logger.LogInformation("Updated approval log ID={Id}", id);
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.ApprovalLogs.Any(a => a.approval_id == id))
                {
                    _logger.LogWarning("Approval log not found for update: ID={Id}", id);
                    return NotFound();
                }
                _logger.LogError("Concurrency error updating approval log ID={Id}", id);
                throw;
            }
            return NoContent();
        }

        // DELETE: api/ApprovalLogs/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteApprovalLog(int id)
        {
            _logger.LogInformation("Deleting (soft) approval log ID={Id}", id);
            var approvalLog = await _context.ApprovalLogs.FindAsync(id);
            if (approvalLog == null)
            {
                _logger.LogWarning("Approval log not found for delete: ID={Id}", id);
                return NotFound();
            }
            // Soft delete: mark as deleted
            approvalLog.is_deleted = true;
            approvalLog.updated_at = DateTime.Now;
            await _context.SaveChangesAsync();
            _logger.LogInformation("Soft-deleted approval log ID={Id}", id);
            return NoContent();
        }
    }
}
