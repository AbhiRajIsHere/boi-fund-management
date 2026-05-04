using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FundManagementAPI.Models
{
    [Table("Report_Files")]
    public class ReportFile
    {
        [Key]
        [Column("report_id")]
        public int report_id { get; set; }

        [Column("report_type")]
        public string report_type { get; set; }

        [Column("file_path")]
        public string file_path { get; set; }

        [Column("generated_at")]
        public DateTime generated_at { get; set; }

        [Column("created_at")]
        public DateTime created_at { get; set; } = DateTime.UtcNow;

        [Column("updated_at")]
        public DateTime updated_at { get; set; } = DateTime.UtcNow;

        [Column("is_deleted")]
        public bool is_deleted { get; set; } = false;
    }
}
