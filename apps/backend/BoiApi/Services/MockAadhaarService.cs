using BoiApi.Models;
using System.Threading.Tasks;

namespace BoiApi.Services
{
    /// <summary>
    /// Dev-only stub that simulates OTP/Auth/e-KYC success.
    /// </summary>
    public class MockAadhaarService : IAadhaarService
    {
        public Task<(bool Success, string Error)> RequestOtpAsync(string aadhaar)
            => Task.FromResult((true, ""));  // always “success”

        public Task<(bool Success, string Error)> AuthenticateAsync(string aadhaar, string otp)
            => Task.FromResult((true, ""));  // always “success”

        public Task<UidData> FetchEKycAsync(string aadhaar)
            => Task.FromResult(new UidData
            {
                Name = "Test User",
                Address = "123 Test Lane, Test City, TC",
                Photo = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="  // blank or a sample base64
            });
    }
}
