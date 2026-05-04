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
    [Authorize]
    public class AccountCategoriesController : ControllerBase
    {
        private readonly FundManagementContext _context;

        public AccountCategoriesController(FundManagementContext context)
        {
            _context = context;
        }

        // GET: api/AccountCategories
        [HttpGet]
        public async Task<ActionResult<IEnumerable<AccountCategory>>> GetAccountCategories()
        {
            return await _context.AccountCategories
                                 .Where(ac => !ac.is_deleted)
                                 .OrderBy(ac => ac.name)
                                 .ToListAsync();
        }

        // GET: api/AccountCategories/5
        [HttpGet("{id}")]
        public async Task<ActionResult<AccountCategory>> GetAccountCategory(int id)
        {
            var accountCategory = await _context.AccountCategories
                                                .FirstOrDefaultAsync(ac => ac.id == id && !ac.is_deleted);

            if (accountCategory == null)
            {
                return NotFound();
            }

            return accountCategory;
        }

        // POST: api/AccountCategories
        [HttpPost]
        public async Task<ActionResult<AccountCategory>> PostAccountCategory([FromBody] AccountCategory accountCategory)
        {
            try
            {
                accountCategory.created_at = DateTime.UtcNow;
                accountCategory.updated_at = DateTime.UtcNow;
                accountCategory.is_deleted = false;
                accountCategory.is_active = true;

                _context.AccountCategories.Add(accountCategory);
                await _context.SaveChangesAsync();

                return CreatedAtAction(nameof(GetAccountCategory), new { id = accountCategory.id }, accountCategory);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "Error while saving Account Category.",
                    error = ex.Message,
                    innerException = ex.InnerException?.Message
                });
            }
        }

        // PUT: api/AccountCategories/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutAccountCategory(int id, AccountCategory accountCategory)
        {
            if (id != accountCategory.id)
            {
                return BadRequest();
            }

            var existingCategory = await _context.AccountCategories
                                                 .FirstOrDefaultAsync(ac => ac.id == id && !ac.is_deleted);

            if (existingCategory == null)
            {
                return NotFound();
            }

            try
            {
                existingCategory.name = accountCategory.name;
                existingCategory.is_active = accountCategory.is_active;
                existingCategory.updated_at = DateTime.UtcNow;

                _context.AccountCategories.Update(existingCategory);
                await _context.SaveChangesAsync();

                return Ok(existingCategory);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "Error while updating Account Category.",
                    error = ex.Message
                });
            }
        }

        // DELETE: api/AccountCategories/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteAccountCategory(int id)
        {
            var accountCategory = await _context.AccountCategories
                                               .FirstOrDefaultAsync(ac => ac.id == id && !ac.is_deleted);

            if (accountCategory == null)
            {
                return NotFound();
            }

            try
            {
                accountCategory.is_deleted = true;
                accountCategory.updated_at = DateTime.UtcNow;

                _context.AccountCategories.Update(accountCategory);
                await _context.SaveChangesAsync();

                return NoContent();
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "Error while deleting Account Category.",
                    error = ex.Message
                });
            }
        }
    }
}
