using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FundManagementAPI.Models
{
    [Table("FundAllocation")]
    public class FundAllocation
    {
        [Key]
        [Column("allocation_id")]
        public int allocation_id { get; set; }

        [Column("vo_id")]
        public int vo_id { get; set; }

        [Column("component")]
        public string component { get; set; }

        [Column("amount")]
        public decimal amount { get; set; }

        [Column("allocation_date")]
        public DateTime allocation_date { get; set; }

        [Column("status")]
        public string status { get; set; }

        [Column("remarks")]
        public string remarks { get; set; }

        [Column("created_at")]
        public DateTime created_at { get; set; } = DateTime.UtcNow;

        [Column("updated_at")]
        public DateTime updated_at { get; set; } = DateTime.UtcNow;

        [Column("is_deleted")]
        public bool is_deleted { get; set; } = false;
    }
}
