using System.ComponentModel.DataAnnotations;

namespace EasyBooking.Services.DTOs.ServiceOfferings;

public class CreateServiceOfferingDto
{
    [Required]
    [MaxLength(150)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(1000)]
    public string? Description { get; set; }

    [Required]
    [Range(1, 1440, ErrorMessage = "Duration must be between 1 and 1440 minutes.")]
    public int DurationMinutes { get; set; }

    [Required]
    [Range(0, double.MaxValue, ErrorMessage = "Price must be zero or positive.")]
    public decimal Price { get; set; }
}

public class UpdateServiceOfferingDto
{
    [Required]
    [MaxLength(150)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(1000)]
    public string? Description { get; set; }

    [Required]
    [Range(1, 1440, ErrorMessage = "Duration must be between 1 and 1440 minutes.")]
    public int DurationMinutes { get; set; }

    [Required]
    [Range(0, double.MaxValue, ErrorMessage = "Price must be zero or positive.")]
    public decimal Price { get; set; }

    public bool IsActive { get; set; }
}

public class ServiceOfferingResponseDto
{
    public Guid Id { get; set; }
    public Guid ServiceProviderId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public int DurationMinutes { get; set; }
    public decimal Price { get; set; }
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class PublicProviderCatalogDto
{
    public Guid ProviderId { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string? Bio { get; set; }
    public string? Specialization { get; set; }
    public List<ServiceOfferingResponseDto> Services { get; set; } = new();
}
