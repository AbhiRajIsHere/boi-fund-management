using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FundManagementAPI.Models
{
    [Table("BOIReceipts")]
    public class BOIReceipt
    {
        [Key]
        [Column("receipt_id")]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int receipt_id { get; set; }

        [Required]
        [Column("vo_id")]
        public int vo_id { get; set; }

        [Column("amount")]
        public decimal amount { get; set; }

        [StringLength(50)]
        [Column("payment_mode")]
        public string payment_mode { get; set; }

        [StringLength(100)]
        [Column("transaction_reference")]
        public string transaction_reference { get; set; }

        [Column("deposited_date")]
        public DateTime deposited_date { get; set; }

        [Column("fetched_from_boi")]
        public bool fetched_from_boi { get; set; } = false;

        [Column("created_at")]
        public DateTime created_at { get; set; } = DateTime.Now;

        [Column("updated_at")]
        public DateTime updated_at { get; set; } = DateTime.Now;

        [Column("is_deleted")]
        public bool is_deleted { get; set; } = false;

        [Column("status")]
        public string Status { get; set; }
    }
}
