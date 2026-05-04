using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FundManagementAPI.Models
{
    public class Role
    {
        [Key]
        [Column("role_id")]
        public int role_id { get; set; }

        [Column("role_name")]
        public string role_name { get; set; }

        [Column("permissions")]
        public string permissions { get; set; }

        [Column("created_at")]
        public DateTime created_at { get; set; } = DateTime.UtcNow;

        [Column("updated_at")]
        public DateTime updated_at { get; set; } = DateTime.UtcNow;

        [Column("is_deleted")]
        public bool is_deleted { get; set; } = false;

        [Column("isMaker")]
        public bool isMaker { get; set; }

        [Column("isChecker")]
        public bool isChecker { get; set; }

        [Column ("isApprover")]
        public bool isApprover { get; set; }

        [Column("isAdmin")]
        public bool isAdmin { get; set; }
    }
}
