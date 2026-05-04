// Services/IsoMessageService.cs

using System;
using System.Linq;
using System.Text;
using IsoProcessor.Models;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace IsoProcessor.Services
{
    public class IsoMessageService : IIsoMessageService
    {
        private readonly ILogger<IsoMessageService> _logger;
        private readonly IConfiguration _configuration;

        // Constructor
        public IsoMessageService(ILogger<IsoMessageService> logger, IConfiguration configuration)
        {
            _logger = logger;
            _configuration = configuration;
        }

        public string BuildMiniStatementRequest(MiniStatementRequest apiRequest)
        {
            try
            {
                _logger.LogDebug("Reading ISO message default values from configuration.");

                // --- 1. Define all message fields ---
                string mti = _configuration["IsoMessageDefaults:MessageId"]!;
                string bitmap = _configuration["IsoMessageDefaults:Bitmap"]!;
                string field002 = _configuration["IsoMessageDefaults:PrimaryAccountNumber"]!;
                string field003 = _configuration["IsoMessageDefaults:ProcessingCode"]!;

                // ********** IMPORTANT CHANGE (uses Amount from request if present) **********
                // Field 004 = transaction amount as 16-digit numeric (amount in paise/cents)
                // If Amount is supplied, multiply by 100, round, pad-left to 16.
                // Otherwise fall back to configured default.
                string field004 =
                    apiRequest.Amount.HasValue
                        ? ((long)Math.Round(apiRequest.Amount.Value * 100M, MidpointRounding.AwayFromZero))
                            .ToString()
                            .PadLeft(16, '0')
                        : _configuration["IsoMessageDefaults:TransactionAmount"]!;

                string field011 = GenerateStan();
                string field012 = DateTime.UtcNow.ToString("yyyyMMddHHmmss");
                string field017 = DateTime.UtcNow.ToString("yyyyMMdd");
                string field024 = _configuration["IsoMessageDefaults:FunctionCode"]!;
                string field032 = _configuration["IsoMessageDefaults:AcquiringInstCode"]!;
                string field049 = _configuration["IsoMessageDefaults:CurrencyCode"]!;
                string field123 = _configuration["IsoMessageDefaults:DccId"]!;
                string debitAcctBankId = _configuration["IsoMessageDefaults:DebitAcctBankId"]!;
                string debitAcctSolId = _configuration["IsoMessageDefaults:DebitAcctSolId"]!;

                // Field 102 (LLVAR): "{BankId}        {SolId}   {AccountNumber}", padded to 34
                string field102 = $"{debitAcctBankId}        {debitAcctSolId}   {apiRequest.AccountNumber}".PadRight(34);

                string field125 = _configuration["IsoMessageDefaults:FreeField1"]!.Trim();

                // --- 2. Build the detailed log message ---
                var logDetails = new StringBuilder();
                logDetails.AppendLine("Generated 1200 Request Message Breakdown (LLVAR Format):");
                logDetails.AppendLine($"  - MTI: {mti}");
                logDetails.AppendLine($"  - Bitmap: {bitmap}");
                logDetails.AppendLine($"  - Field 002 (len={field002.Length}): {field002}");
                logDetails.AppendLine($"  - Field 003: {field003}");
                logDetails.AppendLine($"  - Field 004: {field004}");
                logDetails.AppendLine($"  - Field 011: {field011}");
                logDetails.AppendLine($"  - Field 012: {field012}");
                logDetails.AppendLine($"  - Field 017: {field017}");
                logDetails.AppendLine($"  - Field 024: {field024}");
                logDetails.AppendLine($"  - Field 032 (len={field032.Length}): {field032}");
                logDetails.AppendLine($"  - Field 049: {field049}");
                logDetails.AppendLine($"  - Field 102 (len={field102.Length}): {field102}");
                logDetails.AppendLine($"  - Field 123 (len={field123.Length}): {field123}");
                logDetails.AppendLine($"  - Field 125 (len={field125.Length}): {field125}");

                _logger.LogDebug("Message construction details:\n{Details}", logDetails.ToString());

                // --- 3. Build the actual message string for sending ---
                var messageBody = new StringBuilder();
                messageBody.Append(mti);
                messageBody.Append(bitmap);

                // LLVAR / LLLVAR helpers will prepend the length
                AppendVariableField(messageBody, field002, 2); // Field 002 (LLVAR)

                messageBody.Append(field003); // 003
                messageBody.Append(field004); // 004
                messageBody.Append(field011); // 011
                messageBody.Append(field012); // 012
                messageBody.Append(field017); // 017
                messageBody.Append(field024); // 024

                AppendVariableField(messageBody, field032, 2); // Field 032 (LLVAR)

                messageBody.Append(field049); // 049

                AppendVariableField(messageBody, field102, 2); // Field 102 (LLVAR)
                AppendVariableField(messageBody, field123, 3); // Field 123 (LLLVAR)
                AppendVariableField(messageBody, field125, 3); // Field 125 (LLLVAR)

                // --- 4. Finalize and return ---
                string message = messageBody.ToString();

                // Simple length header example (your host expects "0" + length + message)
                string finalMessage = "0" + message.Length + message;

                _logger.LogInformation("Final ISO message built with header. Total length: {TotalLength}.", finalMessage.Length);

                return finalMessage;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An unexpected error occurred in BuildMiniStatementRequest.");
                throw;
            }
        }

        private void AppendVariableField(StringBuilder builder, string data, int prefixLength)
        {
            if (string.IsNullOrEmpty(data)) return;
            string lengthPrefix = data.Length.ToString().PadLeft(prefixLength, '0');
            builder.Append(lengthPrefix);
            builder.Append(data);
        }

        // ... The rest of the file remains unchanged ...
        public FinancialTransactionResponse ParseFinancialTransactionResponse(string responseMessage)
        {
            // TODO: implement actual ISO parsing; placeholder:
            return new FinancialTransactionResponse();
        }

        public MiniStatementResponse ParseMiniStatementResponse(string responseMessage)
        {
            throw new NotImplementedException();
        }

        private static string GenerateStan()
        {
            // 12-digit numeric; simple random for now
            var rnd = new Random();
            return string.Concat(Enumerable.Range(0, 12).Select(_ => rnd.Next(0, 10).ToString()));
        }
    }
}
