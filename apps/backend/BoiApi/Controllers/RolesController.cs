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
    [Authorize]  // All endpoints are secured
    public class RolesController : ControllerBase
    {
        private readonly FundManagementContext _context;
        private readonly ILogger<RolesController> _logger;

        public RolesController(FundManagementContext context, ILogger<RolesController> logger)
        {
            _context = context;
            _logger = logger;
        }

        // GET: api/Roles
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Role>>> GetRoles()
        {
            _logger.LogInformation("Fetching all roles");
            var roles = await _context.Roles.Where(r => !r.is_deleted).ToListAsync();
            _logger.LogInformation("Returned {Count} roles", roles.Count);
            return roles;
        }

        // GET: api/Roles/5
        [HttpGet("{id}")]
        public async Task<ActionResult<Role>> GetRole(int id)
        {
            _logger.LogInformation("Fetching role ID={Id}", id);
            var role = await _context.Roles.FindAsync(id);
            if (role == null || role.is_deleted)
            {
                _logger.LogWarning("Role not found or deleted: ID={Id}", id);
                return NotFound();
            }
            _logger.LogInformation("Found role: {RoleName} (ID={Id})", role.role_name, id);
            return role;
        }

        // POST: api/Roles
        [HttpPost]
        public async Task<ActionResult<Role>> PostRole(Role role)
        {
            _logger.LogInformation("Creating new role: {RoleName}", role.role_name);
            try
            {
                role.created_at = DateTime.UtcNow;
                role.updated_at = DateTime.UtcNow;
                _context.Roles.Add(role);
                await _context.SaveChangesAsync();
                _logger.LogInformation("Role created: {RoleName} (ID={Id})", role.role_name, role.role_id);
                return CreatedAtAction(nameof(GetRole), new { id = role.role_id }, role);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating role: {RoleName}", role.role_name);
                throw;
            }
        }

        // PUT: api/Roles/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutRole(int id, Role role)
        {
            if (id != role.role_id)
            {
                _logger.LogWarning("PUT mismatch: URL ID={UrlId}, Body ID={BodyId}", id, role.role_id);
                return BadRequest();
            }

            _logger.LogInformation("Updating role ID={Id}", id);
            role.updated_at = DateTime.UtcNow;
            _context.Entry(role).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
                _logger.LogInformation("Updated role ID={Id}", id);
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!RoleExists(id))
                {
                    _logger.LogWarning("Role not found for update: ID={Id}", id);
                    return NotFound();
                }
                _logger.LogError("Concurrency error updating role ID={Id}", id);
                throw;
            }

            return NoContent();
        }

        // DELETE: api/Roles/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteRole(int id)
        {
            _logger.LogInformation("Deleting (soft) role ID={Id}", id);
            var role = await _context.Roles.FindAsync(id);
            if (role == null)
            {
                _logger.LogWarning("Role not found for delete: ID={Id}", id);
                return NotFound();
            }

            role.is_deleted = true;
            role.updated_at = DateTime.UtcNow;
            await _context.SaveChangesAsync();
            _logger.LogInformation("Soft-deleted role ID={Id}", id);

            return NoContent();
        }

        private bool RoleExists(int id)
        {
            return _context.Roles.Any(r => r.role_id == id);
        }
    }
}
