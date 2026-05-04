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
    public class TransactionGrantTypesController : ControllerBase
    {
        private readonly FundManagementContext _context;
        private readonly ILogger<TransactionGrantTypesController> _logger;

        public TransactionGrantTypesController(
            FundManagementContext context,
            ILogger<TransactionGrantTypesController> logger)
        {
            _context = context;
            _logger = logger;
        }

        // GET: api/TransactionGrantTypes
        [HttpGet]
        public async Task<ActionResult<IEnumerable<TransactionGrantType>>> GetTransactionGrantTypes()
        {
            _logger.LogInformation("Fetching all transaction-grant-type mappings");
            var list = await _context.TransactionGrantTypes
                .Where(t => !t.is_deleted)
                .ToListAsync();
            _logger.LogInformation("Returned {Count} mappings", list.Count);
            return list;
        }

        // GET: api/TransactionGrantTypes/5
        [HttpGet("{id}")]
        public async Task<ActionResult<TransactionGrantType>> GetTransactionGrantType(int id)
        {
            _logger.LogInformation("Fetching TransactionGrantType ID={Id}", id);
            var grantType = await _context.TransactionGrantTypes.FindAsync(id);
            if (grantType == null || grantType.is_deleted)
            {
                _logger.LogWarning("Mapping not found or deleted: ID={Id}", id);
                return NotFound();
            }
            _logger.LogInformation("Found mapping: ID={Id}, TransactionID={TxId}, GrantType={Type}",
                id, grantType.transaction_id, grantType.grant_type);
            return grantType;
        }

        // GET: api/TransactionGrantTypes/bytransaction/{transactionId}
        [HttpGet("bytransaction/{transactionId}")]
        public async Task<ActionResult<IEnumerable<TransactionGrantType>>> GetGrantTypesByTransaction(int transactionId)
        {
            _logger.LogInformation("Fetching grant types for Transaction ID={TxId}", transactionId);
            var grantTypes = await _context.TransactionGrantTypes
                .Where(t => t.transaction_id == transactionId && !t.is_deleted)
                .ToListAsync();
            if (grantTypes == null || grantTypes.Count == 0)
            {
                _logger.LogWarning("No grant types found for Transaction ID={TxId}", transactionId);
                return NotFound();
            }
            _logger.LogInformation("Found {Count} grant type(s) for Transaction ID={TxId}", grantTypes.Count, transactionId);
            return grantTypes;
        }

        // POST: api/TransactionGrantTypes
        [HttpPost]
        public async Task<ActionResult<TransactionGrantType>> PostTransactionGrantType(TransactionGrantType grantType)
        {
            _logger.LogInformation("Creating grant type mapping for Transaction ID={TxId}, Type={Type}",
                grantType.transaction_id, grantType.grant_type);
            try
            {
                grantType.created_at = DateTime.UtcNow;
                grantType.updated_at = DateTime.UtcNow;
                _context.TransactionGrantTypes.Add(grantType);
                await _context.SaveChangesAsync();

                _logger.LogInformation("Created mapping ID={Id}", grantType.grant_id);
                return CreatedAtAction(
                    nameof(GetTransactionGrantType),
                    new { id = grantType.grant_id },
                    grantType);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex,
                    "Error creating grant type mapping for Transaction ID={TxId}",
                    grantType.transaction_id);
                throw;
            }
        }

        // PUT: api/TransactionGrantTypes/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutTransactionGrantType(int id, TransactionGrantType grantType)
        {
            if (id != grantType.grant_id)
            {
                _logger.LogWarning("PUT mismatch: URL ID={UrlId}, Body ID={BodyId}", id, grantType.grant_id);
                return BadRequest();
            }

            _logger.LogInformation("Updating mapping ID={Id}", id);
            grantType.updated_at = DateTime.UtcNow;
            _context.Entry(grantType).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
                _logger.LogInformation("Updated mapping ID={Id}", id);
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.TransactionGrantTypes.Any(t => t.grant_id == id))
                {
                    _logger.LogWarning("Mapping not found for update: ID={Id}", id);
                    return NotFound();
                }
                _logger.LogError("Concurrency error updating mapping ID={Id}", id);
                throw;
            }
            return NoContent();
        }

        // DELETE: api/TransactionGrantTypes/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteTransactionGrantType(int id)
        {
            _logger.LogInformation("Deleting (soft) mapping ID={Id}", id);
            var grantType = await _context.TransactionGrantTypes.FindAsync(id);
            if (grantType == null)
            {
                _logger.LogWarning("Mapping not found for delete: ID={Id}", id);
                return NotFound();
            }

            grantType.is_deleted = true;
            grantType.updated_at = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            _logger.LogInformation("Soft-deleted mapping ID={Id}", id);
            return NoContent();
        }
    }
}
