// Controllers/FinancialTransactionController.cs
using IsoProcessor.Models;
using IsoProcessor.Services;
using Microsoft.AspNetCore.Mvc;

namespace IsoProcessor.Controllers;

[ApiController]
[Route("api/transaction")]
public class FinancialTransactionController : ControllerBase
{
    private readonly ILogger<FinancialTransactionController> _logger;
    private readonly IIsoMessageService _isoMessageService;
    private readonly IIsoTcpClient _tcpClient;

    public FinancialTransactionController(
        ILogger<FinancialTransactionController> logger,
        IIsoMessageService isoMessageService,
        IIsoTcpClient tcpClient)
    {
        _logger = logger;
        _isoMessageService = isoMessageService;
        _tcpClient = tcpClient;
    }

    [HttpPost("financial")]
    public async Task<IActionResult> PostFinancialTransaction([FromBody] MiniStatementRequest request)
    {
        var traceId = HttpContext.TraceIdentifier;
        _logger.LogInformation("[{TraceId}] Financial transaction request received for Account: {AccountNumber}", traceId, request.AccountNumber);

        try
        {
            _logger.LogInformation("[{TraceId}] Building ISO request message...", traceId);
            string requestMessage = _isoMessageService.BuildMiniStatementRequest(request);

            // *** THIS IS THE ONLY LINE THAT CHANGED ***
            // Added a newline character '\n' before the {Message} placeholder
            _logger.LogDebug("[{TraceId}] Generated ISO Request Message (with header):\n{Message}", traceId, requestMessage);

            _logger.LogInformation("[{TraceId}] Sending message to financial host...", traceId);
            string? rawResponse = await _tcpClient.SendAndReceiveAsync(requestMessage);

            if (string.IsNullOrEmpty(rawResponse))
            {
                _logger.LogError("[{TraceId}] Failed to receive a response from the financial host (timeout or connection closed).", traceId);
                return StatusCode(504, "Gateway Timeout: No response received from the financial host.");
            }

            _logger.LogDebug("[{TraceId}] Raw Response Body Received:\n{Message}", rawResponse);

            FinancialTransactionResponse parsedResponse = _isoMessageService.ParseFinancialTransactionResponse(rawResponse);
            _logger.LogInformation("[{TraceId}] Parsing complete. Host Response Code: {ResponseCode}", traceId, parsedResponse.ResponseCode);

            if (parsedResponse.ResponseCode == "000")
            {
                _logger.LogInformation("[{TraceId}] Transaction successful. Sending OK (200) response.", traceId);
                return Ok(parsedResponse);
            }
            else
            {
                _logger.LogWarning("[{TraceId}] Transaction was declined by host with Response Code: {ResponseCode}. Initiating reversal logic...", traceId, parsedResponse.ResponseCode);
                _logger.LogInformation("[{TraceId}] Reversal logic placeholder executed.", traceId);
                return BadRequest(parsedResponse);

            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "[{TraceId}] An unhandled exception occurred during the financial transaction process.", traceId);
            return StatusCode(500, "An internal server error occurred.");
        }
    }

    [HttpPost("ministatement")]
    public async Task<IActionResult> GetMiniStatement([FromBody] MiniStatementRequest request)
    {
        var traceId = HttpContext.TraceIdentifier;
        _logger.LogWarning("[{TraceId}] The 'ministatement' endpoint is obsolete and should not be used.", traceId);
        return NotFound("This endpoint is obsolete. Please use '/api/transaction/financial'.");
    }
}