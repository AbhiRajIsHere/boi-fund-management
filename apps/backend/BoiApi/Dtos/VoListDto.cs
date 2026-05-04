namespace FundManagementAPI.Dtos
{
    public record VoListDto(
        int vo_id,
        string? vo_name,
        long? vo_code,
        string? address_line1,
        string? address_line2,
        int? state_id,
        int? city_id,
        string? pincode,
        string? contact_person_name,
        string? contact_number,
        string? email,
        string? bank_name,
        string? bank_account_number,
        string? ifsc_code,
        string? activation_status,
        long? clf_id
    );

    
}
