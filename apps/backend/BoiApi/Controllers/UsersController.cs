using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FundManagementAPI.Data;
using FundManagementAPI.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Extensions.Logging;
using System.Text.RegularExpressions;

namespace FundManagementAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class UsersController : ControllerBase
    {
        private readonly FundManagementContext _context;
        private readonly ILogger<UsersController> _logger;

        public UsersController(FundManagementContext context, ILogger<UsersController> logger)
        {
            _context = context;
            _logger = logger;
        }

        // ✅ GET all users
        [HttpGet]
        public async Task<ActionResult<IEnumerable<User>>> GetUsers()
        {
            var users = await _context.Users.Where(u => !u.is_deleted).ToListAsync();
            return users;
        }

        // ✅ GET user by ID
        [HttpGet("{id}")]
        public async Task<ActionResult<User>> GetUser(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null || user.is_deleted)
                return NotFound();

            return user;
        }

        // ✅ GET user by email
        [HttpGet("byemail/{email}")]
        [AllowAnonymous]
        public async Task<ActionResult<User>> GetUserByEmail(string email)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == email && !u.is_deleted);
            if (user == null)
                return NotFound();
            return user;
        }

        // ✅ CREATE user
        [HttpPost]
        [AllowAnonymous]
        public async Task<IActionResult> PostUser([FromBody] CreateUserDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.full_name) || string.IsNullOrWhiteSpace(dto.Email) || string.IsNullOrWhiteSpace(dto.Password))
                return BadRequest("All fields are required.");

            if (!IsPasswordValid(dto.Password))
                return BadRequest("Password must be at least 8 chars, contain letters, digits, and special characters.");

            if (await _context.Users.AnyAsync(u => u.Email == dto.Email && !u.is_deleted))
                return Conflict("User with this email already exists.");

            var hashed = BCrypt.Net.BCrypt.HashPassword(dto.Password);
            var user = new User
            {
                full_name = dto.full_name,
                Email = dto.Email,
                Mobile = dto.Mobile,
                Password = hashed,
                Status = "Active",
                MustChangePassword = true, // Force password change at first login
                LastPasswordChange = DateTime.UtcNow
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetUser), new { id = user.user_id }, user);
        }

        public record CreateUserDto(string full_name, string Email, string Mobile, string Password);

        // ✅ CHANGE PASSWORD
        [HttpPost("change-password")]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.CurrentPassword) || string.IsNullOrWhiteSpace(request.NewPassword))
                return BadRequest("All fields are required.");

            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == request.Email && !u.is_deleted);
            if (user == null)
                return NotFound("User not found.");

            // Check account lock
            if (user.IsLocked)
                return BadRequest("Your account is locked after 5 failed login attempts. Contact admin.");

            // Check current password
            if (!BCrypt.Net.BCrypt.Verify(request.CurrentPassword, user.Password))
            {
                user.FailedAttempts++;
                if (user.FailedAttempts >= 5)
                {
                    user.IsLocked = true;
                }
                await _context.SaveChangesAsync();
                return BadRequest("Invalid current password.");
            }

            // Check password rules
            if (!IsPasswordValid(request.NewPassword))
                return BadRequest("Password must be at least 8 characters, contain letters, digits, and special characters.");

            if (request.NewPassword.ToLower().Contains(user.Email.ToLower()))
                return BadRequest("Password must not contain or be the same as username/email.");

            // Check reuse of last 5 passwords
            var recentHashes = await _context.PasswordHistories
                .Where(p => p.user_id == user.user_id)
                .OrderByDescending(p => p.changed_at)
                .Take(5)
                .Select(p => p.password_hash)
                .ToListAsync();

            if (recentHashes.Any(hash => BCrypt.Net.BCrypt.Verify(request.NewPassword, hash)))
                return BadRequest("New password must not match your last 5 passwords.");

            // Hash new password
            var newHashedPassword = BCrypt.Net.BCrypt.HashPassword(request.NewPassword);

            // Save old password in history
            _context.PasswordHistories.Add(new PasswordHistory
            {
                user_id = user.user_id,
                password_hash = user.Password,
                changed_at = DateTime.UtcNow
            });

            // Update user
            user.Password = newHashedPassword;
            user.FailedAttempts = 0;
            user.IsLocked = false;
            user.MustChangePassword = false;
            user.LastPasswordChange = DateTime.UtcNow;
            user.updated_at = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Password changed successfully." });
        }

        // ✅ PASSWORD VALIDATION LOGIC
        private bool IsPasswordValid(string password)
        {
            if (string.IsNullOrEmpty(password)) return false;
            if (password.Contains(" ")) return false;
            if (password.Length < 8) return false;
            if (!Regex.IsMatch(password, @"[a-zA-Z]")) return false;
            if (!Regex.IsMatch(password, @"\d")) return false;
            if (!Regex.IsMatch(password, @"[!@#$%^&*(),.?""':{}|<>]")) return false;
            return true;
        }

        public class ChangePasswordRequest
        {
            public string Email { get; set; }
            public string CurrentPassword { get; set; }
            public string NewPassword { get; set; }
        }

        // ✅ LOGIN ENDPOINT WITH LOCKOUT + EXPIRY + MUST CHANGE
        [HttpPost("login")]
        [AllowAnonymous]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == request.Email && !u.is_deleted);
            if (user == null) return NotFound("User not found.");

            if (user.IsLocked)
                return BadRequest("Your account is locked after 5 failed login attempts.");

            if (!BCrypt.Net.BCrypt.Verify(request.Password, user.Password))
            {
                user.FailedAttempts++;
                if (user.FailedAttempts >= 5) user.IsLocked = true;
                await _context.SaveChangesAsync();
                return BadRequest("Invalid credentials.");
            }

            if (user.MustChangePassword)
                return BadRequest("You must change your password before continuing.");

            if (user.LastPasswordChange.HasValue && (DateTime.UtcNow - user.LastPasswordChange.Value).TotalDays > 45)
                return BadRequest("Your password has expired. Please change it before continuing.");

            // Reset failed attempts after success
            user.FailedAttempts = 0;
            user.IsLocked = false;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Login successful." });
        }

        public class LoginRequest
        {
            public string Email { get; set; }
            public string Password { get; set; }
        }
    }
}
