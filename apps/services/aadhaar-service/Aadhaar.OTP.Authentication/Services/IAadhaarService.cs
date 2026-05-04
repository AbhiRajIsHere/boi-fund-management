// Folder: Services
public interface IAadhaarService
{
    Task<(bool success, string txn, string errorMessage)> GenerateOtpAsync(string aadhaarNumber);
    Task<(bool isAuthenticated, string message)> VerifyOtpAsync(string aadhaarNumber, string otp, string txn);
}