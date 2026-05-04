using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FundManagementAPI.Models
{
    [Table("AadhaarAuthLogs")]
    public class AadhaarAuthLog
    {
        [Key]
        [Column("auth_id")]
        public int auth_id { get; set; }

        [Column("user_id")]
        public int user_id { get; set; }

        [Column("aadhaar")]
        public string aadhaar { get; set; }

        [Column("auth_type")]
        public string auth_type { get; set; }

        [Column("status")]
        public string status { get; set; }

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
