using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Collections.Generic;

namespace FundManagementAPI.Models
{
    [Table("States")]
    public class State
    {
        [Key]
        [Column("state_id")]
        public int state_id { get; set; }

        [Column("state_name")]
        [Required]
        [StringLength(100)]
        public string state_name { get; set; }

        // Navigation property for cities in this state
        public ICollection<City> Cities { get; set; }
    }
}