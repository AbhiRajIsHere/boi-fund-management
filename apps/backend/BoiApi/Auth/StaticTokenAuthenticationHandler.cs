using System.Security.Claims;
using System.Text.Encodings.Web;
using Microsoft.AspNetCore.Authentication;
using Microsoft.Extensions.Options;

namespace BoiApi.Auth
{
    public class StaticTokenAuthenticationHandler
        : AuthenticationHandler<AuthenticationSchemeOptions>
    {
        public const string SchemeName = "StaticToken";

        private readonly IConfiguration _config;

        public StaticTokenAuthenticationHandler(
            IOptionsMonitor<AuthenticationSchemeOptions> options,
            ILoggerFactory logger,
            UrlEncoder encoder,
            ISystemClock clock,
            IConfiguration config)
            : base(options, logger, encoder, clock)
        {
            _config = config;
        }

        protected override Task<AuthenticateResult> HandleAuthenticateAsync()
        {
            // Expect: Authorization: Bearer <STATIC_TOKEN>
            if (!Request.Headers.ContainsKey("Authorization"))
                return Task.FromResult(AuthenticateResult.NoResult());

            var header = Request.Headers["Authorization"].ToString();
            if (!header.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase))
                return Task.FromResult(AuthenticateResult.NoResult());

            var token = header.Substring("Bearer ".Length).Trim();

            var expected = _config["Auth:StaticApiToken"];
            if (string.IsNullOrEmpty(expected))
            {
                return Task.FromResult(AuthenticateResult.Fail(
                    "Static token not configured on server"));
            }

            // Constant-time comparison
            if (!CryptographicEquals(token, expected))
            {
                return Task.FromResult(AuthenticateResult.Fail("Invalid static token"));
            }

            // Build a minimal identity
            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, "static-token-client"),
                new Claim(ClaimTypes.Name, "static-token-client"),
                new Claim(ClaimTypes.Role, "iframe")
            };
            var identity = new ClaimsIdentity(claims, SchemeName);
            var principal = new ClaimsPrincipal(identity);
            var ticket = new AuthenticationTicket(principal, SchemeName);

            return Task.FromResult(AuthenticateResult.Success(ticket));
        }

        private static bool CryptographicEquals(string a, string b)
        {
            if (a is null || b is null || a.Length != b.Length) return false;
            var result = 0;
            for (int i = 0; i < a.Length; i++) result |= a[i] ^ b[i];
            return result == 0;
        }
    }
}
