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
    public class FundAllocationsController : ControllerBase
    {
        private readonly FundManagementContext _context;

        public FundAllocationsController(FundManagementContext context)
        {
            _context = context;
        }

        // GET: api/FundAllocations
        [HttpGet]
        public async Task<ActionResult<IEnumerable<FundAllocation>>> GetFundAllocations()
        {
            return await _context.FundAllocations.Where(f => !f.is_deleted).ToListAsync();
        }

        // GET: api/FundAllocations/5
        [HttpGet("{id}")]
        public async Task<ActionResult<FundAllocation>> GetFundAllocation(int id)
        {
            var allocation = await _context.FundAllocations.FindAsync(id);
            if (allocation == null || allocation.is_deleted)
            {
                return NotFound();
            }
            return allocation;
        }

        // POST: api/FundAllocations
        [HttpPost]
        public async Task<ActionResult<FundAllocation>> PostFundAllocation(FundAllocation allocation)
        {
            allocation.created_at = DateTime.UtcNow;
            allocation.updated_at = DateTime.UtcNow;
            _context.FundAllocations.Add(allocation);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetFundAllocation), new { id = allocation.allocation_id }, allocation);
        }

        // PUT: api/FundAllocations/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutFundAllocation(int id, FundAllocation allocation)
        {
            if (id != allocation.allocation_id)
            {
                return BadRequest();
            }

            allocation.updated_at = DateTime.UtcNow;
            _context.Entry(allocation).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!FundAllocationExists(id))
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

        // DELETE: api/FundAllocations/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteFundAllocation(int id)
        {
            var allocation = await _context.FundAllocations.FindAsync(id);
            if (allocation == null)
            {
                return NotFound();
            }
            // Soft delete: mark as deleted
            allocation.is_deleted = true;
            allocation.updated_at = DateTime.UtcNow;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        private bool FundAllocationExists(int id)
        {
            return _context.FundAllocations.Any(f => f.allocation_id == id);
        }
    }
}
