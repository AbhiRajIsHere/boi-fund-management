using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FundManagementAPI.Models
{
    public class UserRole
    {
        [Key]
        [Column("user_role_id")]
        public int user_role_id { get; set; }

        [Column("user_id")]
        public int user_id { get; set; }

        [Column("role_id")]
        public int role_id { get; set; }

        [Column("assigned_at")]
        public DateTime assigned_at { get; set; } = DateTime.UtcNow;

        [Column("created_at")]
        public DateTime created_at { get; set; } = DateTime.UtcNow;

        [Column("updated_at")]
        public DateTime updated_at { get; set; } = DateTime.UtcNow;

        [Column("is_deleted")]
        public bool is_deleted { get; set; } = false;
    }
}
