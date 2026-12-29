using EasyBooking.Services.DTOs.Booking;
namespace EasyBooking.Services.Interfaces.Services;

public interface IBookingService
{
    Task<BookingResponseDto> CreateBookingAsync(
        string customerId,
        CreateBookingRequestDto dto,
        CancellationToken cancellationToken = default);

    Task<BookingResponseDto> ReviewBookingAsync(
        string providerUserId,
        int bookingId,
        BookingDecisionDto dto,
        CancellationToken cancellationToken = default);
    Task<BookingResponseDto> CancelBookingAsync(
    string actorUserId,
    string actorRole,
    int bookingId,
    CancelBookingRequestDto? dto = null,
    CancellationToken cancellationToken = default);
    Task<BookingDashboardDto> GetCustomerDashboardAsync(
    string customerId,
    CancellationToken cancellationToken = default);

    Task<BookingDashboardDto> GetProviderDashboardAsync(
        string providerUserId,
        CancellationToken cancellationToken = default);

    Task<BookingDashboardDto> GetAdminDashboardAsync(
        CancellationToken cancellationToken = default);
}
