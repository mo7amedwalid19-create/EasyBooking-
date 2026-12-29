using EasyBooking.Services.DTOs.Availability;

namespace EasyBooking.Services.Interfaces.Services;

public interface IAvailabilityService
{
    Task<DailyAvailabilityDto> GetDailyAvailabilityAsync(
        Guid serviceOfferingId,
        DateOnly date,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<DailyAvailabilityDto>> GetAvailabilityRangeAsync(
        Guid serviceOfferingId,
        DateOnly startDate,
        DateOnly endDate,
        CancellationToken cancellationToken = default);
}