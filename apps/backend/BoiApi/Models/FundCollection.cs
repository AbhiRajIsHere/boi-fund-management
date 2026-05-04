using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FundManagementAPI.Models
{
    [Table("FundCollection")]
    public class FundCollection
    {
        [Key]
        [Column("collection_id")]
        public int collection_id { get; set; }

        [Column("vo_id")]
        public int vo_id { get; set; }

        [Column("collected_amount")]
        public decimal collected_amount { get; set; }

        [Column("collection_date")]
        public DateTime collection_date { get; set; }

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
