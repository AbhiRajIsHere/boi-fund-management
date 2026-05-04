using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FundManagementAPI.Models
{
    [Table("System_Audit_Logs")]
    public class SystemAuditLog
    {
        [Key]
        [Column("log_id")]
        public int log_id { get; set; }

        [Column("user_id")]
        public int user_id { get; set; }

        [Column("action")]
        public string action { get; set; }

        [Column("timestamp")]
        public DateTime timestamp { get; set; }

        [Column("created_at")]
        public DateTime created_at { get; set; } = DateTime.UtcNow;

        [Column("updated_at")]
        public DateTime updated_at { get; set; } = DateTime.UtcNow;

        [Column("is_deleted")]
        public bool is_deleted { get; set; } = false;
    }
}
