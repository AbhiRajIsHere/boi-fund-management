namespace FundManagementAPI.Dtos;

public record ClfVoMappingDto(
    int mapping_id,
    long? clf_code,
    long? vo_code,
    DateTime? created_at,
    DateTime? updated_at,
    bool is_deleted
);
