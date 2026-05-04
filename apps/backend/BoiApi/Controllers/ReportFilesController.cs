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
    [Authorize] // All endpoints require JWT authentication
    public class ReportFilesController : ControllerBase
    {
        private readonly FundManagementContext _context;

        public ReportFilesController(FundManagementContext context)
        {
            _context = context;
        }

        // GET: api/ReportFiles
        [HttpGet]
        public async Task<ActionResult<IEnumerable<ReportFile>>> GetReportFiles()
        {
            return await _context.ReportFiles.Where(r => !r.is_deleted).ToListAsync();
        }

        // GET: api/ReportFiles/5
        [HttpGet("{id}")]
        public async Task<ActionResult<ReportFile>> GetReportFile(int id)
        {
            var reportFile = await _context.ReportFiles.FindAsync(id);
            if (reportFile == null || reportFile.is_deleted)
            {
                return NotFound();
            }
            return reportFile;
        }

        // POST: api/ReportFiles
        [HttpPost]
        public async Task<ActionResult<ReportFile>> PostReportFile(ReportFile reportFile)
        {
            reportFile.created_at = DateTime.UtcNow;
            reportFile.updated_at = DateTime.UtcNow;
            _context.ReportFiles.Add(reportFile);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetReportFile), new { id = reportFile.report_id }, reportFile);
        }

        // PUT: api/ReportFiles/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutReportFile(int id, ReportFile reportFile)
        {
            if (id != reportFile.report_id)
            {
                return BadRequest();
            }

            reportFile.updated_at = DateTime.UtcNow;
            _context.Entry(reportFile).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!ReportFileExists(id))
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

        // DELETE: api/ReportFiles/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteReportFile(int id)
        {
            var reportFile = await _context.ReportFiles.FindAsync(id);
            if (reportFile == null)
            {
                return NotFound();
            }
            // Soft delete: mark as deleted
            reportFile.is_deleted = true;
            reportFile.updated_at = DateTime.UtcNow;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        private bool ReportFileExists(int id)
        {
            return _context.ReportFiles.Any(r => r.report_id == id);
        }
    }
}
