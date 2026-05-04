using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FundManagementAPI.Models
{
    [Table("CLF_UserMapping")]
    public class ClfUserMapping
    {
        // Optionally, you can use a composite key (clf_id, user_id)
        // or create a surrogate key (mapping_id). Here we'll use a surrogate key.

        [Key]
        [Column("mapping_id")]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int mapping_id { get; set; }

        [Column("clf_id")]
        [Required]
        public int clf_id { get; set; }

        [Column("user_id")]
        [Required]
        public int user_id { get; set; }

        [Column("created_at")]
        public DateTime created_at { get; set; } = DateTime.UtcNow;

        [Column("updated_at")]
        public DateTime updated_at { get; set; } = DateTime.UtcNow;

        [Column("is_deleted")]
        public bool is_deleted { get; set; } = false;
    }
}
