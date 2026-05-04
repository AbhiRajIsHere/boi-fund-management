// Folder: Controllers
using Microsoft.AspNetCore.Mvc;


[ApiController]
[Route("api/[controller]")]
public class AadhaarController : ControllerBase
{
    private readonly IAadhaarService _aadhaarService;

    public AadhaarController(IAadhaarService aadhaarService)
    {
        _aadhaarService = aadhaarService;
    }

    [HttpPost("generate-otp")]
    public async Task<IActionResult> GenerateOtp([FromBody] OtpGenerationRequest request)
    {
        if (request == null || string.IsNullOrWhiteSpace(request.AadhaarNumber) || request.AadhaarNumber.Length != 12)
        {
            return BadRequest("Invalid Aadhaar number provided.");
        }

        var (success, txn, errorMessage) = await _aadhaarService.GenerateOtpAsync(request.AadhaarNumber);

        if (!success)
        {
            return StatusCode(500, new { Message = errorMessage });
        }

        // The client must store this txn and send it back for verification.
        return Ok(new { TransactionId = txn, Message = errorMessage });
    }

    [HttpPost("verify-otp")]
    public async Task<IActionResult> VerifyOtp([FromBody] OtpVerificationRequest request)
    {
        if (request == null || string.IsNullOrWhiteSpace(request.AadhaarNumber) || string.IsNullOrWhiteSpace(request.Otp) || string.IsNullOrWhiteSpace(request.TransactionId))
        {
            return BadRequest("Aadhaar Number, OTP, and TransactionId are required.");
        }

        var (isAuthenticated, message) = await _aadhaarService.VerifyOtpAsync(request.AadhaarNumber, request.Otp, request.TransactionId);

        if (!isAuthenticated)
        {
            return Unauthorized(new { IsAuthenticated = false, Message = message });
        }

        return Ok(new { IsAuthenticated = true, Message = message });
    }
}

// DTO Models
public class OtpGenerationRequest
{
    public string AadhaarNumber { get; set; }
}

public class OtpVerificationRequest
{
    public string AadhaarNumber { get; set; }
    public string Otp { get; set; }
    public string TransactionId { get; set; }
}