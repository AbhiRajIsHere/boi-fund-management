namespace BoiApi.Models
{
    // --- Request Models ---

    public class OtpRequest
    {
        public string Aadhaar { get; set; } = "";
    }

    public class AuthRequest
    {
        public string Aadhaar { get; set; } = "";
        public string Otp { get; set; } = "";
    }

    public class EkkycRequest
    {
        public string Aadhaar { get; set; } = "";
    }

    // --- Data Model for e-KYC Response ---
    public class UidData
    {
        public string Name { get; set; } = "";
        public string Address { get; set; } = "";
        public string Photo { get; set; } = "";  // base64 JPEG
    }
}
