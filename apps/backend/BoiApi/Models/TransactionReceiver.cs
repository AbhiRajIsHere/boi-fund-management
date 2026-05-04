using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FundManagementAPI.Models
{
    [Table("TransactionReceiver")]
    public class TransactionReceiver
    {
        [Key]
        public int transaction_id { get; set; }

        public string source_system { get; set; }

        public string received_data { get; set; }

        public DateTime received_at { get; set; } = DateTime.UtcNow;

        public string status { get; set; }
    }
}
