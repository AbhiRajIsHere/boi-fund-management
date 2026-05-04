// Services/IIsoMessage-Service.cs
using IsoProcessor.Models;

namespace IsoProcessor.Services;

public interface IIsoMessageService
{
    // This method builds the ISO 8583 request message.
    string BuildMiniStatementRequest(MiniStatementRequest request);

    // This method is now considered obsolete for the new flow but is kept for reference.
    MiniStatementResponse ParseMiniStatementResponse(string responseMessage);

    // This is the new method for parsing the response of the financial transaction.
    FinancialTransactionResponse ParseFinancialTransactionResponse(string responseMessage);
}