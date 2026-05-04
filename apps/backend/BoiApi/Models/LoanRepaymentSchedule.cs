using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FundManagementAPI.Models
{
    [Table("Loan_Repayment_schedule")]
    public class LoanRepaymentSchedule
    {
        [Key]
        [Column("schedule_id")]
        public int schedule_id { get; set; }

        [Column("transaction_id")]
        public int transaction_id { get; set; }

        [Column("due_date")]
        public DateTime due_date { get; set; }

        [Column("emi_amount")]
        public decimal emi_amount { get; set; }

        [Column("status")]
        public string status { get; set; }

        [Column("created_at")]
        public DateTime created_at { get; set; } = DateTime.UtcNow;

        [Column("updated_at")]
        public DateTime updated_at { get; set; } = DateTime.UtcNow;

        [Column("is_deleted")]
        public bool is_deleted { get; set; } = false;
    }
}
