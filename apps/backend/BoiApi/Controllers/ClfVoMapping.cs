using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;

[Table("CLF_VO_Mapping")]
public class ClfVoMapping
{
    [Key]
    [Column("mapping_id")]
    public int mapping_id { get; set; }          // mapping_id is INT IDENTITY (keep int)

    [Column("clf_code")]
    public long? clf_code { get; set; }          // BIGINT -> long?

    [Column("vo_code")]
    public long? vo_code { get; set; }           // BIGINT -> long?

    [Column("created_at")]
    public DateTime created_at { get; set; } = DateTime.UtcNow;

    [Column("updated_at")]
    public DateTime updated_at { get; set; } = DateTime.UtcNow;

    [Column("is_deleted")]
    public bool is_deleted { get; set; } = false;
}
