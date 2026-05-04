// Models/MiniStatementRequest.cs
namespace IsoProcessor.Models
{
    public class MiniStatementRequest
    {
        public required string AccountNumber { get; set; }
        public decimal? Amount { get; set; }   // <— add this
    }
}
