using System.ComponentModel.DataAnnotations;

namespace EasyBooking.Services.DTOs.Discovery;

public class ServiceSearchQueryDto
{
    public string? Name { get; set; }
    public string? Category { get; set; }
    public string? Location { get; set; }

    [Range(0, double.MaxValue)]
    public decimal? MinPrice { get; set; }

    [Range(0, double.MaxValue)]
    public decimal? MaxPrice { get; set; }

    [Range(1, int.MaxValue)]
    public int PageNumber { get; set; } = 1;

    [Range(1, 100)]
    public int PageSize { get; set; } = 10;
}

public class ServiceSearchResultDto
{
    public Guid ServiceId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public int DurationMinutes { get; set; }
    public decimal Price { get; set; }
    public ServiceProviderSummaryDto Provider { get; set; } = null!;
}

public class ServiceProviderSummaryDto
{
    public Guid ProviderId { get; set; }
    public string BusinessName { get; set; } = string.Empty;
    public string Specialty { get; set; } = string.Empty;
    public string? Address { get; set; }
}

public class PagedResponseDto<T>
{
    public IReadOnlyList<T> Items { get; set; } = Array.Empty<T>();
    public int TotalCount { get; set; }
    public int PageNumber { get; set; }
    public int PageSize { get; set; }
    public int TotalPages => PageSize <= 0 ? 0 : (int)Math.Ceiling((double)TotalCount / PageSize);
}
