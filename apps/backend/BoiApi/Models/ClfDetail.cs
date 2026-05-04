// FundManagementAPI/Models/ClfDetail.cs

using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FundManagementAPI.Models
{
    [Table("CLF_Details")]
    public class ClfDetail
    {
        [Key]
        [Column("clf_id")]
        public int clf_id { get; set; }

        // ✅ CHANGE: Allow nulls for all string properties
        [Column("clf_name")]
        public string? clf_name { get; set; }

        [Column("clf_code")]
        public long? clf_code { get; set; }     // ✅ matches BIGINT


        // --- NEW ADDRESS FIELDS ---
        [Column("address_line1")]
        [StringLength(255)]
        public string? address_line1 { get; set; } // ✅ CHANGE

        [Column("address_line2")]
        [StringLength(255)]
        public string? address_line2 { get; set; } // ✅ CHANGE

        [Column("city_id")]
        public int? city_id { get; set; }

        [Column("state_id")]
        public int? state_id { get; set; }

        [Column("pincode")]
        [StringLength(10)]
        public string? pincode { get; set; } // ✅ CHANGE

        // Navigation properties
        [ForeignKey("city_id")]
        public City? City { get; set; }

        [ForeignKey("state_id")]
        public State? State { get; set; }
        // --- END NEW ADDRESS FIELDS ---

        [Column("created_at")]
        public DateTime created_at { get; set; } = DateTime.UtcNow;

        [Column("updated_at")]
        public DateTime updated_at { get; set; } = DateTime.UtcNow;

        [Column("is_deleted")]
        public bool is_deleted { get; set; } = false;

        [Column("contact_person_name")]
        public string? contact_person_name { get; set; } // ✅ CHANGE

        [Column("contact_number")]
        public string? contact_number { get; set; } // ✅ CHANGE

        [Column("email")]
        public string? email { get; set; } // ✅ CHANGE

        [Column("bank_name")]
        public string? bank_name { get; set; } // ✅ CHANGE

        [Column("branch_name")]
        public string? branch_name { get; set; } // ✅ CHANGE

        [Column("bank_account_number")]
        public string? bank_account_number { get; set; } // ✅ CHANGE

        [Column("account_category")]
        public string? account_category { get; set; } // ✅ CHANGE - renamed from account_type

        [Column("account_type")]
        public string? account_type { get; set; } // ✅ NEW - for Savings/Current values

        [Column("ifsc_code")]
        public string? ifsc_code { get; set; } // ✅ CHANGE

        [Column("activation_status")]
        public string? activation_status { get; set; } // ✅ CHANGE
    }
}