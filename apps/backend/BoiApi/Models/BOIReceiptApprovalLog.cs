using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FundManagementAPI.Models
{
    [Table("BOIReceiptApprovalLogs")]
    public class BOIReceiptApprovalLog
    {
        [Key]
        [Column("approval_id")]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int approval_id { get; set; }

        [Column("receipt_id")]
        [Required]
        public int receipt_id { get; set; }

        [Column("approver_email")]
        [StringLength(255)]
        public string approver_email { get; set; }

        [Column("remarks")]
        public string remarks { get; set; }

        [Column("approved_at")]
        public DateTime? approved_at { get; set; }

        [Column("created_at")]
        public DateTime created_at { get; set; } = DateTime.UtcNow;

        [Column("updated_at")]
        public DateTime updated_at { get; set; } = DateTime.UtcNow;

        [Column("is_deleted")]
        public bool is_deleted { get; set; } = false;

        [Column("process")]
        [StringLength(50)]
        public string process { get; set; }

        [Column("file_path")]
        [StringLength(500)]
        public string file_path { get; set; }

        [Column("status")]
        [StringLength(50)]
        public string status { get; set; }
    }
}
