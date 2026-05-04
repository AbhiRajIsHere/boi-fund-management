using Microsoft.AspNetCore.Mvc;

[Route("api/[controller]")]
[ApiController]
public class NotificationController : ControllerBase
{
    private readonly SmsService _smsService;

    public NotificationController(SmsService smsService)
    {
        _smsService = smsService;
    }

    [HttpGet("send-otp")]
    public async Task<IActionResult> SendOtp(string phone)
    {
        var message = "CTStoCBS Integration: All Steps completed. Result: Process Successful.";
        var result = await _smsService.SendSmsAsync(phone, message);

        if (result)
            return Ok("✅ SMS sent");
        else
            return StatusCode(500, "❌ Failed to send SMS");
    }
}
