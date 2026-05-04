using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FundManagementAPI.Models
{
    [Table("Uploaded_Files")]
    public class UploadedFile
    {
        [Key]
        [Column("file_id")]
        public int file_id { get; set; }

        [Column("file_name")]
        public string file_name { get; set; }

        [Column("file_path")]
        public string file_path { get; set; }

        [Column("file_size")]
        public long file_size { get; set; }

        [Column("file_type")]
        public string file_type { get; set; }

        [Column("uploaded_at")]
        public DateTime uploaded_at { get; set; }

        [Column("created_at")]
        public DateTime created_at { get; set; } = DateTime.UtcNow;

        [Column("updated_at")]
        public DateTime updated_at { get; set; } = DateTime.UtcNow;

        [Column("is_deleted")]
        public bool is_deleted { get; set; } = false;
    }
}
