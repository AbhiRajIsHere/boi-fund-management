// Models/MiniStatementResponse.cs
namespace IsoProcessor.Models;

public class MiniStatementResponse
{
    public string? MessageType { get; set; }
    public string? ResponseCode { get; set; }
    public string? ApprovalCode { get; set; }
    public string? SerialNumber { get; set; }
    public string? BalanceData { get; set; } // Field 048
    public List<TransactionDetail> Transactions { get; set; } = new();
}