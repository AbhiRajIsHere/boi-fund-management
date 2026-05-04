using BoiApi.Models;
using System.Threading.Tasks;

namespace BoiApi.Services
{
    /// <summary>
    /// Abstraction for Aadhaar operations (OTP, Auth, e-KYC).
    /// We’ll provide both a mock and a real implementation.
    /// </summary>
    public interface IAadhaarService
    {
        /// <summary>Request an OTP. Returns (Success, ErrorCode).</summary>
        Task<(bool Success, string Error)> RequestOtpAsync(string aadhaar);

        /// <summary>Authenticate OTP. Returns (Success, ErrorCode).</summary>
        Task<(bool Success, string Error)> AuthenticateAsync(string aadhaar, string otp);

        /// <summary>Fetch e-KYC data (name, address, photo).</summary>
        Task<UidData> FetchEKycAsync(string aadhaar);
    }
}
