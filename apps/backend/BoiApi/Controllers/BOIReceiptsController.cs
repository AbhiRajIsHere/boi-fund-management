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
    [Authorize]  // Require JWT for all endpoints
    public class BOIReceiptsController : ControllerBase
    {
        private readonly FundManagementContext _context;
        public BOIReceiptsController(FundManagementContext context)
        {
            _context = context;
        }

        // GET: api/BOIReceipts
        [HttpGet]
        public async Task<ActionResult<IEnumerable<BOIReceipt>>> GetBOIReceipts()
        {
            return await _context.BOIReceipts
                .Where(r => !r.is_deleted)
                .ToListAsync();
        }

        // GET: api/BOIReceipts/5
        [HttpGet("{id}")]
        public async Task<ActionResult<BOIReceipt>> GetBOIReceipt(int id)
        {
            var receipt = await _context.BOIReceipts.FindAsync(id);
            if (receipt == null || receipt.is_deleted) return NotFound();
            return receipt;
        }

        // POST: api/BOIReceipts
        [HttpPost]
        public async Task<ActionResult<BOIReceipt>> PostBOIReceipt(BOIReceipt receipt)
        {
            receipt.created_at = DateTime.UtcNow;
            receipt.updated_at = DateTime.UtcNow;
            _context.BOIReceipts.Add(receipt);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetBOIReceipt),
                                   new { id = receipt.receipt_id },
                                   receipt);
        }

        // PUT: api/BOIReceipts/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutBOIReceipt(int id, BOIReceipt receipt)
        {
            if (id != receipt.receipt_id) return BadRequest();

            receipt.updated_at = DateTime.UtcNow;
            _context.Entry(receipt).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.BOIReceipts.Any(r => r.receipt_id == id))
                    return NotFound();
                throw;
            }

            return NoContent();
        }

        // DELETE: api/BOIReceipts/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteBOIReceipt(int id)
        {
            var receipt = await _context.BOIReceipts.FindAsync(id);
            if (receipt == null) return NotFound();

            receipt.is_deleted = true;
            receipt.updated_at = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
