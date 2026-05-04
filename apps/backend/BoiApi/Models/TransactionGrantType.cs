using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FundManagementAPI.Models
{
    [Table("TransactionGrantTypes")]
    public class TransactionGrantType
    {
        [Key]
        [Column("grant_id")]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int grant_id { get; set; }

        [Column("transaction_id")]
        [Required]
        public int transaction_id { get; set; }

        [Column("grant_type")]
        [Required]
        public string grant_type { get; set; }

        [Column("created_at")]
        public DateTime created_at { get; set; } = DateTime.UtcNow;

        [Column("updated_at")]
        public DateTime updated_at { get; set; } = DateTime.UtcNow;

        [Column("is_deleted")]
        public bool is_deleted { get; set; } = false;
    }
}
