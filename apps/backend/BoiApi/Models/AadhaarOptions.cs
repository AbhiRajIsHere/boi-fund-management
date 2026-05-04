public class AadhaarOptions
{
    public string AuaCode { get; set; }
    public string SubAuaCode { get; set; }
    public string LicenseKey { get; set; }
    public string UidaiHost { get; set; }
    public string SigningCertPath { get; set; }
    public string? SigningCertPassword { get; set; } // Can be nullable
    public string EncryptionCertPath { get; set; }
}