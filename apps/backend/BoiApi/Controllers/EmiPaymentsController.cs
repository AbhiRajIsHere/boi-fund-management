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
    public class EmiPaymentsController : ControllerBase
    {
        private readonly FundManagementContext _context;

        public EmiPaymentsController(FundManagementContext context)
        {
            _context = context;
        }

        // GET: api/EmiPayments
        [HttpGet]
        public async Task<ActionResult<IEnumerable<EmiPayment>>> GetEmiPayments()
        {
            return await _context.EmiPayments.Where(e => !e.is_deleted).ToListAsync();
        }

        // GET: api/EmiPayments/5
        [HttpGet("{id}")]
        public async Task<ActionResult<EmiPayment>> GetEmiPayment(int id)
        {
            var emiPayment = await _context.EmiPayments.FindAsync(id);
            if (emiPayment == null || emiPayment.is_deleted)
            {
                return NotFound();
            }
            return emiPayment;
        }

        // POST: api/EmiPayments
        [HttpPost]
        public async Task<ActionResult<EmiPayment>> PostEmiPayment(EmiPayment emiPayment)
        {
            emiPayment.created_at = DateTime.UtcNow;
            emiPayment.updated_at = DateTime.UtcNow;
            _context.EmiPayments.Add(emiPayment);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetEmiPayment), new { id = emiPayment.emi_id }, emiPayment);
        }

        // PUT: api/EmiPayments/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutEmiPayment(int id, EmiPayment emiPayment)
        {
            if (id != emiPayment.emi_id)
            {
                return BadRequest();
            }

            emiPayment.updated_at = DateTime.UtcNow;
            _context.Entry(emiPayment).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!EmiPaymentExists(id))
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

        // DELETE: api/EmiPayments/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteEmiPayment(int id)
        {
            var emiPayment = await _context.EmiPayments.FindAsync(id);
            if (emiPayment == null)
            {
                return NotFound();
            }
            // Soft delete: mark as deleted
            emiPayment.is_deleted = true;
            emiPayment.updated_at = DateTime.UtcNow;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        private bool EmiPaymentExists(int id)
        {
            return _context.EmiPayments.Any(e => e.emi_id == id);
        }
    }
}
