using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Numerics;

namespace FundManagementAPI.Models
{
    [Table("VO_Details")]
    public class VO_Detail
    {
        [Key]
        [Column("vo_id")]
        public int vo_id { get; set; }

        [Column("vo_name")]
        public string? vo_name { get; set; }                 // ⬅️ nullable

        [Column("created_at")]
        public DateTime created_at { get; set; } = DateTime.UtcNow;

        [Column("updated_at")]
        public DateTime updated_at { get; set; } = DateTime.UtcNow;

        [Column("is_deleted")]
        public bool is_deleted { get; set; } = false;

        [Column("address_line1")] public string? address_line1 { get; set; }   // ⬅️ nullable
        [Column("address_line2")] public string? address_line2 { get; set; }   // ⬅️ nullable
        [Column("state_id")] public int? state_id { get; set; }
        [Column("city_id")] public int? city_id { get; set; }
        [Column("pincode")] public string? pincode { get; set; }   // ⬅️ nullable

        [Column("contact_person_name")] public string? contact_person_name { get; set; } // ⬅️
        [Column("contact_number")] public string? contact_number { get; set; } // ⬅️
        [Column("email")] public string? email { get; set; } // ⬅️

        [Column("bank_name")] public string? bank_name { get; set; } // ⬅️
        [Column("bank_account_number")] public string? bank_account_number { get; set; } // ⬅️
        [Column("ifsc_code")] public string? ifsc_code { get; set; } // ⬅️

        [Column("activation_status")] public string? activation_status { get; set; } // ⬅️

        [Column("vo_code")] public long? vo_code { get; set; } // ⬅️

        [Column("account_category")] public string? account_category { get; set; } // ⬅️ CHANGED from account_type

        [Column("account_type")] public string? account_type { get; set; } // ⬅️ NEW - for Savings/Current values

        [Column("branch_name")] public string? branch_name { get; set; } // ⬅️

    }
}
