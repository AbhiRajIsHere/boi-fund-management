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
      // All endpoints require JWT authentication
    public class TransactionsController : ControllerBase
    {
        private readonly FundManagementContext _context;
        private readonly ILogger<TransactionsController> _logger;

        public TransactionsController(FundManagementContext context, ILogger<TransactionsController> logger)
        {
            _context = context;
            _logger = logger;
        }

        // GET: api/Transactions
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Transaction>>> GetTransactions()
        {
            _logger.LogInformation("Fetching all transactions (excluding deleted)");
            var list = await _context.Transactions.Where(t => !t.is_deleted).ToListAsync();
            _logger.LogInformation("Returned {Count} transactions", list.Count);
            return list;
        }

        // GET: api/Transactions/5
        [HttpGet("{id}")]
        public async Task<ActionResult<Transaction>> GetTransaction(int id)
        {
            _logger.LogInformation("Fetching transaction ID={Id}", id);
            var transaction = await _context.Transactions.FindAsync(id);
            if (transaction == null || transaction.is_deleted)
            {
                _logger.LogWarning("Transaction not found or deleted: ID={Id}", id);
                return NotFound();
            }
            _logger.LogInformation("Found transaction: ID={Id}, Component={Component}, Amount={Amount}",
                id, transaction.component, transaction.amount);
            return transaction;
        }

        // POST: api/Transactions
        [HttpPost]
        public async Task<ActionResult<Transaction>> PostTransaction(Transaction transaction)
        {
            _logger.LogInformation("Creating new transaction for VO_ID={VoId}, Component={Component}, Amount={Amount}",
                transaction.vo_id, transaction.component, transaction.amount);

            try
            {
                transaction.created_at = DateTime.UtcNow;
                transaction.updated_at = DateTime.UtcNow;
                _context.Transactions.Add(transaction);
                await _context.SaveChangesAsync();

                _logger.LogInformation("Transaction created with ID={Id}", transaction.transaction_id);
                return CreatedAtAction(nameof(GetTransaction), new { id = transaction.transaction_id }, transaction);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating transaction for VO_ID={VoId}", transaction.vo_id);
                throw;
            }
        }

        // PUT: api/Transactions/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutTransaction(int id, Transaction transaction)
        {
            if (id != transaction.transaction_id)
            {
                _logger.LogWarning("PUT mismatch: URL ID={UrlId}, Body ID={BodyId}", id, transaction.transaction_id);
                return BadRequest();
            }

            _logger.LogInformation("Updating transaction ID={Id}", id);
            transaction.updated_at = DateTime.UtcNow;
            _context.Entry(transaction).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
                _logger.LogInformation("Transaction updated: ID={Id}", id);
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!TransactionExists(id))
                {
                    _logger.LogWarning("Transaction not found for update: ID={Id}", id);
                    return NotFound();
                }
                _logger.LogError("Concurrency error updating transaction ID={Id}", id);
                throw;
            }
            return NoContent();
        }

        // DELETE: api/Transactions/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteTransaction(int id)
        {
            _logger.LogInformation("Deleting (soft) transaction ID={Id}", id);
            var transaction = await _context.Transactions.FindAsync(id);
            if (transaction == null)
            {
                _logger.LogWarning("Transaction not found for delete: ID={Id}", id);
                return NotFound();
            }

            transaction.is_deleted = true;
            transaction.updated_at = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            _logger.LogInformation("Transaction soft-deleted: ID={Id}", id);
            return NoContent();
        }

        private bool TransactionExists(int id)
        {
            return _context.Transactions.Any(t => t.transaction_id == id);
        }
    }
}
