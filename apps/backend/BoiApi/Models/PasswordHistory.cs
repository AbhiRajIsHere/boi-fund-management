using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FundManagementAPI.Models
{
    [Table("PasswordHistory")]
    public class PasswordHistory
    {
        [Key]
        public int id { get; set; }

        [Required]
        public int user_id { get; set; }

        [Required]
        public string password_hash { get; set; }

        public DateTime changed_at { get; set; } = DateTime.UtcNow;

        // Optional: navigation property to the User (if needed)
        [ForeignKey("user_id")]
        public User User { get; set; }
    }
}
