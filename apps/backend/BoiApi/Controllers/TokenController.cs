using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Cors;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Text;
using System.Security.Claims;
using FundManagementAPI.Data;
using FundManagementAPI.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Extensions.Logging;
using System.Linq;
using System;

namespace FundManagementAPI.Controllers
{
    public class MyCustomException : Exception
    {
        public MyCustomException() { }

        public MyCustomException(string message)
            : base(message) { }

        public MyCustomException(string message, Exception inner)
            : base(message, inner) { }
    }

    [Route("api/[controller]")]
    [ApiController]
    public class TokenController : ControllerBase
    {
        private readonly FundManagementContext _context;
        private readonly IConfiguration _configuration;
        private readonly ILogger<TokenController> _logger;

        public TokenController(
            FundManagementContext context,
            IConfiguration configuration,
            ILogger<TokenController> logger)
        {
            _context = context;
            _configuration = configuration;
            _logger = logger;
        }

        // POST: api/Token
        [HttpPost]
        [AllowAnonymous]
        public IActionResult Authenticate([FromBody] LoginModel login)
        {
            if (login == null)
            {
                _logger.LogWarning("Authenticate called with null login payload.");
                return BadRequest("Invalid request.");
            }

            _logger.LogInformation("Authenticate called for Email={Email}", login.Email);

            // 1. Find user by email (only non-deleted users)
            var user = _context.Users
                .SingleOrDefault(u => u.Email == login.Email && !u.is_deleted);

            if (user == null)
            {
                _logger.LogWarning("Authentication failed: email not found: {Email}", login.Email);
                return Unauthorized("Invalid email or password.");
            }

            // 2. Compare hashed password using BCrypt
            bool isPasswordValid = BCrypt.Net.BCrypt.Verify(login.Password, user.Password);
            if (!isPasswordValid)
            {
                _logger.LogWarning("Authentication failed: invalid password for Email={Email}", login.Email);
                return Unauthorized("Invalid email or password.");
            }

            // 3. Generate JWT token
            var jwtSection = _configuration.GetSection("Jwt");
            var secret = jwtSection["Secret"];
            var issuer = jwtSection["Issuer"];
            var audience = jwtSection["Audience"];

            if (string.IsNullOrWhiteSpace(secret))
            {
                _logger.LogError("JWT Secret is missing in configuration.");
                return StatusCode(500, "JWT Secret is not configured.");
            }

            var keyBytes = Encoding.ASCII.GetBytes(secret);
            var signingKey = new SymmetricSecurityKey(keyBytes);

            var claims = new[]
            {
                // This will be available as User.Identity.Name
                new Claim(ClaimTypes.Name,  user.user_id.ToString()),
                new Claim(ClaimTypes.Email, user.Email)
                // If later you add roles:
                // new Claim(ClaimTypes.Role, user.Role)
            };

            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(claims),
                Expires = DateTime.UtcNow.AddHours(1),

                // MUST match Jwt:Issuer and Jwt:Audience from your configuration
                Issuer = issuer,
                Audience = audience,

                SigningCredentials = new SigningCredentials(
                    signingKey,
                    SecurityAlgorithms.HmacSha256Signature)
            };

            var tokenHandler = new JwtSecurityTokenHandler();
            var securityToken = tokenHandler.CreateToken(tokenDescriptor);
            var tokenString = tokenHandler.WriteToken(securityToken);

            _logger.LogInformation("Authentication succeeded for Email={Email}; Token generated", login.Email);

            return Ok(new
            {
                Token = tokenString
            });
        }

        // Model for login requests.
        public class LoginModel
        {
            public string Email { get; set; }
            public string Password { get; set; }
        }
    }
}
