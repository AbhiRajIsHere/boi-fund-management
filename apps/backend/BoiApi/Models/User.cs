using System;
using System.ComponentModel.DataAnnotations;

namespace FundManagementAPI.Models
{
    public class User
    {
        [Key]
        public int user_id { get; set; }

        
        public string full_name { get; set; }

        [Required]
        public string Email { get; set; }

        public string Mobile { get; set; }

        [Required]
        public string Password { get; set; } // stored as BCrypt hash

        public string Status { get; set; }

        public DateTime created_at { get; set; } = DateTime.UtcNow;

        public DateTime updated_at { get; set; } = DateTime.UtcNow;

        public bool is_deleted { get; set; } = false;

        // 🔒 Added Columns for Password Policy
        public int FailedAttempts { get; set; } = 0;

        public bool IsLocked { get; set; } = false;

        public DateTime? LastPasswordChange { get; set; } = DateTime.UtcNow;

        public bool MustChangePassword { get; set; } = false;
    }
}
