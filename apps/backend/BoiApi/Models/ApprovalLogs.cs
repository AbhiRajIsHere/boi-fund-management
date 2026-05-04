using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FundManagementAPI.Models
{
    [Table("ApprovalLogs")]
    public class ApprovalLog
    {
        [Key]
        [Column("approval_id")]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int approval_id { get; set; }

        [Column("transaction_id")]
        [Required]
        public int transaction_id { get; set; }

        [Column("approver_email")]
        [Required]
        public string approver_email { get; set; }

        [Column("remarks")]
        public string remarks { get; set; }

        [Column("approved_at")]
        public DateTime approved_at { get; set; } = DateTime.Now;

        [Column("created_at")]
        public DateTime created_at { get; set; } = DateTime.Now;

        [Column("updated_at")]
        public DateTime updated_at { get; set; } = DateTime.Now;

        [Column("is_deleted")]
        public bool is_deleted { get; set; } = false;

        // New columns
        [Column("process")]
        public string process { get; set; }

        [Column("file_path")]
        public string file_path { get; set; }

        // Updated or new status column. If you already had a status column,
        // this property now reflects the new structure.
        [Column("status")]
        public string status { get; set; }
    }
}
