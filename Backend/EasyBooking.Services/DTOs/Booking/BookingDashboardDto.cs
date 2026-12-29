namespace EasyBooking.Services.DTOs.Booking;

public class BookingDashboardDto
{
    public int PendingCount { get; set; }
    public int UpcomingCount { get; set; }
    public int PreviousCount { get; set; }

    public IReadOnlyList<BookingResponseDto> Pending { get; set; } = [];
    public IReadOnlyList<BookingResponseDto> Upcoming { get; set; } = [];
    public IReadOnlyList<BookingResponseDto> Previous { get; set; } = [];
}