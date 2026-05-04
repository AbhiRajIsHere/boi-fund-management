using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FundManagementAPI.Data;
using FundManagementAPI.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Extensions.Logging;
using System.Threading.Tasks;
using System.Linq;
using System.Collections.Generic;
using System;

namespace FundManagementAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]  // All endpoints require authorization
    public class UserRolesController : ControllerBase
    {
        private readonly FundManagementContext _context;
        private readonly ILogger<UserRolesController> _logger;

        public UserRolesController(FundManagementContext context, ILogger<UserRolesController> logger)
        {
            _context = context;
            _logger = logger;
        }

        // GET: api/UserRoles
        [HttpGet]
        public async Task<ActionResult<IEnumerable<UserRole>>> GetUserRoles()
        {
            _logger.LogInformation("Fetching all user-role mappings");
            var list = await _context.UserRoles.Where(ur => !ur.is_deleted).ToListAsync();
            _logger.LogInformation("Returned {Count} user-role mappings", list.Count);
            return list;
        }

        // GET: api/UserRoles/5
        [HttpGet("{id}")]
        public async Task<ActionResult<UserRole>> GetUserRole(int id)
        {
            _logger.LogInformation("Fetching UserRole with ID={Id}", id);
            var userRole = await _context.UserRoles.FindAsync(id);
            if (userRole == null || userRole.is_deleted)
            {
                _logger.LogWarning("UserRole not found or deleted: ID={Id}", id);
                return NotFound();
            }
            _logger.LogInformation("Found UserRole: ID={Id}, UserID={UserId}, RoleID={RoleId}",
                id, userRole.user_id, userRole.role_id);
            return userRole;
        }

        // POST: api/UserRoles
        [HttpPost]
        public async Task<ActionResult<UserRole>> PostUserRole(UserRole userRole)
        {
            _logger.LogInformation("Creating a new UserRole mapping: UserID={UserId}, RoleID={RoleId}",
                userRole.user_id, userRole.role_id);
            try
            {
                userRole.created_at = DateTime.UtcNow;
                userRole.updated_at = DateTime.UtcNow;
                _context.UserRoles.Add(userRole);
                await _context.SaveChangesAsync();

                _logger.LogInformation("Created UserRole mapping ID={Id}", userRole.user_role_id);
                return CreatedAtAction(nameof(GetUserRole), new { id = userRole.user_role_id }, userRole);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating UserRole mapping for UserID={UserId}", userRole.user_id);
                throw;
            }
        }

        // PUT: api/UserRoles/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutUserRole(int id, UserRole userRole)
        {
            if (id != userRole.user_role_id)
            {
                _logger.LogWarning("PUT mismatch: URL ID={UrlId}, Body ID={BodyId}", id, userRole.user_role_id);
                return BadRequest();
            }

            _logger.LogInformation("Updating UserRole ID={Id}", id);
            userRole.updated_at = DateTime.UtcNow;
            _context.Entry(userRole).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
                _logger.LogInformation("Updated UserRole ID={Id}", id);
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!UserRoleExists(id))
                {
                    _logger.LogWarning("UserRole not found for update: ID={Id}", id);
                    return NotFound();
                }
                _logger.LogError("Concurrency error updating UserRole ID={Id}", id);
                throw;
            }

            return NoContent();
        }

        // DELETE: api/UserRoles/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteUserRole(int id)
        {
            _logger.LogInformation("Deleting (soft) UserRole ID={Id}", id);
            var userRole = await _context.UserRoles.FindAsync(id);
            if (userRole == null)
            {
                _logger.LogWarning("UserRole not found for delete: ID={Id}", id);
                return NotFound();
            }

            userRole.is_deleted = true;
            userRole.updated_at = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            _logger.LogInformation("Soft-deleted UserRole ID={Id}", id);
            return NoContent();
        }

        private bool UserRoleExists(int id)
        {
            return _context.UserRoles.Any(e => e.user_role_id == id);
        }
    }
}
