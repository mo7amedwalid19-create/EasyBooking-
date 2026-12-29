using EasyBooking.Core.Entities;

namespace EasyBooking.Services.Interfaces.Repository;

public interface IAvailabilityRepository
{
    Task<ProviderWorkingDay?> GetWorkingDayAsync(
        Guid serviceProviderId,
        DayOfWeek dayOfWeek,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<ServiceCustomDuration>> GetCustomDurationsAsync(
        Guid serviceOfferingId,
        Guid serviceProviderId,
        DayOfWeek? dayOfWeek = null,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<ProviderBlockedDay>> GetBlockedDaysForDateAsync(
        Guid serviceProviderId,
        DateOnly date,
        CancellationToken cancellationToken = default);
    // Step 1: Base Schedule — Working Days & Shifts
    Task<IReadOnlyList<ProviderWorkingDay>> GetWorkingDaysByProviderAsync(
        Guid providerId, CancellationToken cancellationToken = default);

    Task<ProviderWorkingDay?> GetWorkingDayForUpdateAsync(
        Guid providerId, DayOfWeek dayOfWeek, CancellationToken cancellationToken = default);

    Task AddWorkingDayAsync(
        ProviderWorkingDay workingDay, CancellationToken cancellationToken = default);

    void RemoveWorkingHours(IEnumerable<ProviderWorkingHour> workingHours);

    Task AddWorkingHoursAsync(
        IEnumerable<ProviderWorkingHour> workingHours, CancellationToken cancellationToken = default);

    // Step 1: Base Schedule — Blocked Days
    Task<IReadOnlyList<ProviderBlockedDay>> GetBlockedDaysByProviderAsync(
        Guid providerId, DateOnly? from = null, DateOnly? to = null, CancellationToken cancellationToken = default);

    Task<ProviderBlockedDay?> GetBlockedDayByIdAsync(
        Guid id, CancellationToken cancellationToken = default);

    Task AddBlockedDayAsync(
        ProviderBlockedDay blockedDay, CancellationToken cancellationToken = default);

    void RemoveBlockedDay(ProviderBlockedDay blockedDay);
    
    ////////////////////////////////////////////
     
     
    Task<IReadOnlyList<ServiceCustomDuration>> GetCustomDurationsByProviderAsync(Guid providerId);
    Task<ServiceCustomDuration?> GetCustomDurationForUpdateAsync(Guid providerId, Guid serviceOfferingId, DayOfWeek? dayOfWeek);
    Task<ServiceCustomDuration?> GetCustomDurationByIdAsync(Guid id);
    Task AddCustomDurationAsync(ServiceCustomDuration customDuration);
    void RemoveCustomDuration(ServiceCustomDuration customDuration);
}
