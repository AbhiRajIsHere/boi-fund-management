namespace BoiApi.Models
{
    public class JwtSettings
    {
        public string Secret { get; set; } = string.Empty;

        // Optional, but Program.cs expects them to exist
        public string? Issuer { get; set; }
        public string? Audience { get; set; }

        // Optional extras if you want central control of lifetimes
        public int AccessTokenMinutes { get; set; } = 60;
        public int RefreshTokenDays { get; set; } = 7;
    }
}
