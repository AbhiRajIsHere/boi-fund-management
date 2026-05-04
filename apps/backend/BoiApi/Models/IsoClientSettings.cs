namespace BoiApi.Models
{
    public class IsoClientSettings
    {
        // The section name in appsettings.json
        public const string SectionName = "IsoClient";

        public string IpAddress { get; set; }
        public int Port { get; set; }
        public int TimeoutMilliseconds { get; set; }
    }
}
