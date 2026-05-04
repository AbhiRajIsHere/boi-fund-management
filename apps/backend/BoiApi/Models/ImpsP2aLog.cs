public class ImpsP2aLog
{
    public int Id { get; set; }
    public string? ReqId { get; set; }
    public string? Channel { get; set; }
    public string? ReqType { get; set; }
    public DateTime? Timestamp { get; set; }

    public string? RemName { get; set; }
    public string? RemMobNum { get; set; }
    public string? RemAccNum { get; set; }   // 👈 used for join to CLF

    public string? BeneName { get; set; }
    public string? BeneIFSC { get; set; }
    public string? BeneAccNum { get; set; }  // 👈 used for join to VO

    public decimal? Amount { get; set; }

    public string? RespCode { get; set; }
    public string? RespMsg { get; set; }
    public string? RespTxnId { get; set; }
    public string? RespRRN { get; set; }
    public string? RespNodeName { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
