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
    public class FundCollectionsController : ControllerBase
    {
        private readonly FundManagementContext _context;

        public FundCollectionsController(FundManagementContext context)
        {
            _context = context;
        }

        // GET: api/FundCollections
        [HttpGet]
        public async Task<ActionResult<IEnumerable<FundCollection>>> GetFundCollections()
        {
            return await _context.FundCollections.Where(fc => !fc.is_deleted).ToListAsync();
        }

        // GET: api/FundCollections/5
        [HttpGet("{id}")]
        public async Task<ActionResult<FundCollection>> GetFundCollection(int id)
        {
            var fundCollection = await _context.FundCollections.FindAsync(id);
            if (fundCollection == null || fundCollection.is_deleted)
            {
                return NotFound();
            }
            return fundCollection;
        }

        // POST: api/FundCollections
        [HttpPost]
        public async Task<ActionResult<FundCollection>> PostFundCollection(FundCollection fundCollection)
        {
            fundCollection.created_at = DateTime.UtcNow;
            fundCollection.updated_at = DateTime.UtcNow;
            _context.FundCollections.Add(fundCollection);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetFundCollection), new { id = fundCollection.collection_id }, fundCollection);
        }

        // PUT: api/FundCollections/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutFundCollection(int id, FundCollection fundCollection)
        {
            if (id != fundCollection.collection_id)
            {
                return BadRequest();
            }

            fundCollection.updated_at = DateTime.UtcNow;
            _context.Entry(fundCollection).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!FundCollectionExists(id))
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

        // DELETE: api/FundCollections/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteFundCollection(int id)
        {
            var fundCollection = await _context.FundCollections.FindAsync(id);
            if (fundCollection == null)
            {
                return NotFound();
            }
            // Soft delete: mark as deleted
            fundCollection.is_deleted = true;
            fundCollection.updated_at = DateTime.UtcNow;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        private bool FundCollectionExists(int id)
        {
            return _context.FundCollections.Any(fc => fc.collection_id == id);
        }
    }
}
