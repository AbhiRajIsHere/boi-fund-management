namespace FundManagementAPI.Dtos;

public record PagedResult<T>(
    IEnumerable<T> items,
    int totalCount,
    int pageNumber,
    int pageSize
);
