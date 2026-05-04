using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FundManagementAPI.Models
{
    [Table("API_Logs")]
    public class ApiLog
    {
        [Key]
        [Column("api_call_id")]
        public int api_call_id { get; set; }

        [Column("request_type")]
        public string request_type { get; set; }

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
