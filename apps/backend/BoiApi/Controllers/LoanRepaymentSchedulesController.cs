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
    public class LoanRepaymentSchedulesController : ControllerBase
    {
        private readonly FundManagementContext _context;

        public LoanRepaymentSchedulesController(FundManagementContext context)
        {
            _context = context;
        }

        // GET: api/LoanRepaymentSchedules
        [HttpGet]
        public async Task<ActionResult<IEnumerable<LoanRepaymentSchedule>>> GetLoanRepaymentSchedules()
        {
            return await _context.LoanRepaymentSchedules.Where(s => !s.is_deleted).ToListAsync();
        }

        // GET: api/LoanRepaymentSchedules/5
        [HttpGet("{id}")]
        public async Task<ActionResult<LoanRepaymentSchedule>> GetLoanRepaymentSchedule(int id)
        {
            var schedule = await _context.LoanRepaymentSchedules.FindAsync(id);
            if (schedule == null || schedule.is_deleted)
            {
                return NotFound();
            }
            return schedule;
        }

        // POST: api/LoanRepaymentSchedules
        [HttpPost]
        public async Task<ActionResult<LoanRepaymentSchedule>> PostLoanRepaymentSchedule(LoanRepaymentSchedule schedule)
        {
            schedule.created_at = DateTime.UtcNow;
            schedule.updated_at = DateTime.UtcNow;
            _context.LoanRepaymentSchedules.Add(schedule);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetLoanRepaymentSchedule), new { id = schedule.schedule_id }, schedule);
        }

        // PUT: api/LoanRepaymentSchedules/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutLoanRepaymentSchedule(int id, LoanRepaymentSchedule schedule)
        {
            if (id != schedule.schedule_id)
            {
                return BadRequest();
            }

            schedule.updated_at = DateTime.UtcNow;
            _context.Entry(schedule).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!LoanRepaymentScheduleExists(id))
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

        // DELETE: api/LoanRepaymentSchedules/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteLoanRepaymentSchedule(int id)
        {
            var schedule = await _context.LoanRepaymentSchedules.FindAsync(id);
            if (schedule == null)
            {
                return NotFound();
            }
            // Soft delete: mark as deleted
            schedule.is_deleted = true;
            schedule.updated_at = DateTime.UtcNow;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        private bool LoanRepaymentScheduleExists(int id)
        {
            return _context.LoanRepaymentSchedules.Any(s => s.schedule_id == id);
        }
    }
}
