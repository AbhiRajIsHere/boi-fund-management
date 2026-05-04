using BoiApi.Models;
using BoiApi.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging; // Add this 'using' directive
using System;
using System.Threading.Tasks;

namespace BoiApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AadhaarController : ControllerBase
    {
        private readonly IAadhaarService _svc;
        private readonly ILogger<AadhaarController> _logger;

        // Inject ILogger into the constructor 
        public AadhaarController(IAadhaarService svc, ILogger<AadhaarController> logger)
        {
            _svc = svc;
            _logger = logger;
        }

        [HttpPost("otp")]
        public async Task<IActionResult> RequestOtp([FromBody] OtpRequest req)
        {
            var maskedAadhaar = MaskAadhaar(req?.Aadhaar);
            _logger.LogInformation("RequestOtp called for Aadhaar={MaskedAadhaar}", maskedAadhaar);

            if (req == null || string.IsNullOrWhiteSpace(req.Aadhaar))
            {
                _logger.LogWarning("RequestOtp failed: Request body or Aadhaar number was null or empty.");
                return BadRequest(new { ret = "n", err = "Aadhaar number is required." });
            }

            try
            {
                var (success, error) = await _svc.RequestOtpAsync(req.Aadhaar);
                if (success)
                {
                    _logger.LogInformation("OTP request successful for Aadhaar={MaskedAadhaar}", maskedAadhaar);
                    return Ok(new { ret = "y" });
                }
                else
                {
                    _logger.LogWarning("OTP request failed for Aadhaar={MaskedAadhaar}. Reason: {Error}", maskedAadhaar, error);
                    return BadRequest(new { ret = "n", err = error });
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An unexpected error occurred during OTP request for Aadhaar={MaskedAadhaar}", maskedAadhaar);
                return StatusCode(500, new { ret = "n", err = "An internal server error occurred." });
            }
        }

        [HttpPost("auth")]
        public async Task<IActionResult> Authenticate([FromBody] AuthRequest req)
        {
            var maskedAadhaar = MaskAadhaar(req?.Aadhaar);
            _logger.LogInformation("Authenticate called for Aadhaar={MaskedAadhaar}", maskedAadhaar);

            if (req == null || string.IsNullOrWhiteSpace(req.Aadhaar) || string.IsNullOrWhiteSpace(req.Otp))
            {
                _logger.LogWarning("Authentication failed: Missing Aadhaar or OTP in request for Aadhaar={MaskedAadhaar}", maskedAadhaar);
                return BadRequest(new { ret = "n", err = "Aadhaar number and OTP are required." });
            }

            try
            {
                var (success, error) = await _svc.AuthenticateAsync(req.Aadhaar, req.Otp);
                if (success)
                {
                    _logger.LogInformation("Authentication successful for Aadhaar={MaskedAadhaar}", maskedAadhaar);
                    return Ok(new { ret = "y" });
                }
                else
                {
                    _logger.LogWarning("Authentication failed for Aadhaar={MaskedAadhaar}. Reason: {Error}", maskedAadhaar, error);
                    return BadRequest(new { ret = "n", err = error });
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An unexpected error occurred during authentication for Aadhaar={MaskedAadhaar}", maskedAadhaar);
                return StatusCode(500, new { ret = "n", err = "An internal server error occurred." });
            }
        }

        [HttpPost("ekyc")]
        public async Task<IActionResult> EKyc([FromBody] EkkycRequest req)
        {
            var maskedAadhaar = MaskAadhaar(req?.Aadhaar);
            _logger.LogInformation("EKyc called for Aadhaar={MaskedAadhaar}", maskedAadhaar);

            if (req == null || string.IsNullOrWhiteSpace(req.Aadhaar))
            {
                _logger.LogWarning("eKYC failed: Request body or Aadhaar number was null or empty.");
                return BadRequest(new { error = "Aadhaar number is required." });
            }

            try
            {
                var data = await _svc.FetchEKycAsync(req.Aadhaar);
                _logger.LogInformation("eKYC data fetched successfully for Aadhaar={MaskedAadhaar}", maskedAadhaar);
                return Ok(data);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An unexpected error occurred during eKYC fetch for Aadhaar={MaskedAadhaar}", maskedAadhaar);
                return StatusCode(500, new { error = "An internal server error occurred." });
            }
        }

        /// <summary>
        /// Masks an Aadhaar number for safe logging, showing only the last 4 digits.
        /// </summary>
        private static string MaskAadhaar(string aadhaar)
        {
            if (string.IsNullOrEmpty(aadhaar) || aadhaar.Length <= 4)
            {
                return "****"; // Return a generic mask if input is invalid or too short
            }
            return new string('*', aadhaar.Length - 4) + aadhaar.Substring(aadhaar.Length - 4);
        }
    }
}