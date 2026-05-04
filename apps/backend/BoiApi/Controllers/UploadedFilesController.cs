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
    public class UploadedFilesController : ControllerBase
    {
        private readonly FundManagementContext _context;

        public UploadedFilesController(FundManagementContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<UploadedFile>>> GetUploadedFiles()
        {
            return await _context.UploadedFiles.Where(uf => !uf.is_deleted).ToListAsync();
        }

        // GET: api/UploadedFiles/5
        [HttpGet("{id}")]
        public async Task<ActionResult<UploadedFile>> GetUploadedFile(int id)
        {
            var uploadedFile = await _context.UploadedFiles.FindAsync(id);
            if (uploadedFile == null || uploadedFile.is_deleted)
            {
                return NotFound();
            }
            return uploadedFile;
        }

        // POST: api/UploadedFiles
        [HttpPost]
        public async Task<ActionResult<UploadedFile>> PostUploadedFile(UploadedFile uploadedFile)
        {
            uploadedFile.created_at = DateTime.UtcNow;
            uploadedFile.updated_at = DateTime.UtcNow;
            _context.UploadedFiles.Add(uploadedFile);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetUploadedFile), new { id = uploadedFile.file_id }, uploadedFile);
        }

        // PUT: api/UploadedFiles/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutUploadedFile(int id, UploadedFile uploadedFile) 
        {
            if (id != uploadedFile.file_id)
            {
                return BadRequest();
            }

            uploadedFile.updated_at = DateTime.UtcNow;
            _context.Entry(uploadedFile).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!UploadedFileExists(id))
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

        // DELETE: api/UploadedFiles/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteUploadedFile(int id)
        {
            var uploadedFile = await _context.UploadedFiles.FindAsync(id);
            if (uploadedFile == null)
            {
                return NotFound();
            }
            // Soft delete: mark as deleted
            uploadedFile.is_deleted = true;
            uploadedFile.updated_at = DateTime.UtcNow;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        private bool UploadedFileExists(int id)
        {
            return _context.UploadedFiles.Any(uf => uf.file_id == id);
        }
    }
}
