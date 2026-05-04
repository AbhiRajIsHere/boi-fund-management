// /Controllers/IsoTransactionController.cs

using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging; // Make sure this 'using' directive is present
using System;
using System.Threading.Tasks;
using BoiApi.Services;

[ApiController]
[Route("api/[controller]")]
public class IsoTransactionController : ControllerBase
{
    private readonly IIsoTransactionClient _isoClient;
    private readonly ILogger<IsoTransactionController> _logger;

    // Inject ILogger just like in your TokenController
    public IsoTransactionController(IIsoTransactionClient isoClient, ILogger<IsoTransactionController> logger)
    {
        _isoClient = isoClient;
        _logger = logger;
    }

    // This model for the request body remains the same
    public class TransactionRequest
    {
        public string AccountNumber { get; set; }
        public string Amount { get; set; }
        public string Scheme { get; set; }
        public string Urn { get; set; }
    }

    [HttpPost("execute")]
    public async Task<IActionResult> ExecuteTransaction([FromBody] TransactionRequest request)
    {
        // Log the initial call, just like "Authenticate called..."
        _logger.LogInformation("ExecuteTransaction called for AccountNumber={AccountNumber}", request?.AccountNumber);

        if (request == null || string.IsNullOrEmpty(request.AccountNumber))
        {
            // Log the specific validation failure, just like "email not found"
            _logger.LogWarning("Authentication failed: Request body was null or AccountNumber was missing.");
            return BadRequest("Invalid request data.");
        }

        try
        {
            // Call the service to perform the transaction
            string result = await _isoClient.SendTransactionAsync(
                request.AccountNumber,
                request.Amount,
                request.Scheme,
                request.Urn
            );

            var parts = result.Split('|');
            var response = new { ResponseCode = parts[0], TransactionId = parts[1] };

            // Log the successful outcome, just like "Authentication succeeded..."
            _logger.LogInformation(
                "Transaction successful for AccountNumber={AccountNumber}. ResponseCode={ResponseCode}, TransactionId={TransactionId}",
                request.AccountNumber, response.ResponseCode, response.TransactionId);

            return Ok(response);
        }
        catch (TimeoutException ex)
        {
            // Log specific, expected exceptions with full details
            _logger.LogError(ex,
                "Transaction timed out for AccountNumber={AccountNumber}. A reversal may be required.",
                request.AccountNumber);

            return StatusCode(504, new { Error = "Gateway Timeout", Message = "The operation timed out." });
        }
        catch (Exception ex)
        {
            // Log any other unexpected exception
            _logger.LogError(ex,
                "An unhandled error occurred during transaction for AccountNumber={AccountNumber}",
                request.AccountNumber);

            return StatusCode(500, new { Error = "Internal Server Error", Message = "An internal error occurred." });
        }
    }
}