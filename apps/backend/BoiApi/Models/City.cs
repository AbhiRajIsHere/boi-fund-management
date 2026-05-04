using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FundManagementAPI.Models
{
    [Table("Cities")]
    public class City
    {
        [Key]
        [Column("city_id")]
        public int city_id { get; set; }

        [Column("city_name")]
        [Required]
        [StringLength(100)]
        public string city_name { get; set; }

        [Column("state_id")]
        public int state_id { get; set; }

        // Navigation property for the parent State
        [ForeignKey("state_id")]
        public State State { get; set; }
    }
}