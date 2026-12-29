using System.ComponentModel.DataAnnotations;
using EasyBooking.Core.Enums;

namespace EasyBooking.Services.DTOs.Booking;

public class CreateBookingRequestDto
{
    [Required]
    public Guid ServiceOfferingId { get; set; }

    [Required]
    public DateTime AppointmentDate { get; set; }

    [MaxLength(1000)]
    public string? Notes { get; set; }
}

public class BookingDecisionDto
{
    [Required]
    public bool Approve { get; set; }

    [MaxLength(500)]
    public string? Notes { get; set; }
}

public class BookingResponseDto
{
    public int Id { get; set; }
    public DateTime AppointmentDate { get; set; }
    public BookingStatus Status { get; set; }
    public string StatusName { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; }

    public string CustomerId { get; set; } = string.Empty;
    public string CustomerName { get; set; } = string.Empty;

    public Guid ServiceProviderProfileId { get; set; }
    public string ProviderBusinessName { get; set; } = string.Empty;

    public Guid ServiceOfferingId { get; set; }
    public string ServiceName { get; set; } = string.Empty;
    public int DurationMinutes { get; set; }
    public decimal Price { get; set; }
}