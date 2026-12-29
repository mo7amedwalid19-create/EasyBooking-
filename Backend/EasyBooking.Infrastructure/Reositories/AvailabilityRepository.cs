using EasyBooking.Core.Entities;
using EasyBooking.Infrastructure.Data;
using EasyBooking.Services.Interfaces.Repository;
using Microsoft.EntityFrameworkCore;

namespace EasyBooking.Infrastructure.Repositories;

public class AvailabilityRepository : IAvailabilityRepository
{
    private readonly AppDbContext _context;

    public AvailabilityRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<ProviderWorkingDay?> GetWorkingDayAsync(
        Guid serviceProviderId,
        DayOfWeek dayOfWeek,
        CancellationToken cancellationToken = default)
    {
        return await _context.ProviderWorkingDays
            .AsNoTracking()
            .Include(w => w.WorkingHours.Where(h => h.IsActive))
            .FirstOrDefaultAsync(
                w => w.ServiceProviderId == serviceProviderId && w.DayOfWeek == dayOfWeek,
                cancellationToken);
    }

    public async Task<IReadOnlyList<ServiceCustomDuration>> GetCustomDurationsAsync(
        Guid serviceOfferingId,
        Guid serviceProviderId,
        DayOfWeek? dayOfWeek = null,
        CancellationToken cancellationToken = default)
    {
        var query = _context.ServiceCustomDurations
            .AsNoTracking()
            .Where(d => d.ServiceOfferingId == serviceOfferingId &&
                        d.ServiceProviderId == serviceProviderId);

        if (dayOfWeek.HasValue)
        {
            query = query.Where(d => d.DayOfWeek == dayOfWeek.Value || d.DayOfWeek == null);
        }

        return await query.ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<ProviderBlockedDay>> GetBlockedDaysForDateAsync(
        Guid serviceProviderId,
        DateOnly date,
        CancellationToken cancellationToken = default)
    {
        return await _context.ProviderBlockedDays
            .AsNoTracking()
            .Where(b => b.ServiceProviderId == serviceProviderId && b.BlockedDate == date)
            .ToListAsync(cancellationToken);
    }
    public async Task<IReadOnlyList<ProviderWorkingDay>> GetWorkingDaysByProviderAsync(
        Guid providerId, CancellationToken cancellationToken = default)
    {
        return await _context.ProviderWorkingDays
            .AsNoTracking()
            .Include(w => w.WorkingHours)
            .Where(w => w.ServiceProviderId == providerId)
            .OrderBy(w => w.DayOfWeek)
            .ToListAsync(cancellationToken);
    }
    public async Task<ProviderWorkingDay?> GetWorkingDayForUpdateAsync(
        Guid providerId, DayOfWeek dayOfWeek, CancellationToken cancellationToken = default)
    {
        return await _context.ProviderWorkingDays
            .Include(w => w.WorkingHours)
            .FirstOrDefaultAsync(
                w => w.ServiceProviderId == providerId && w.DayOfWeek == dayOfWeek,
                cancellationToken);
    }
    public async Task AddWorkingDayAsync(
        ProviderWorkingDay workingDay, CancellationToken cancellationToken = default)
    {
        await _context.ProviderWorkingDays.AddAsync(workingDay, cancellationToken);
    }

    public void RemoveWorkingHours(IEnumerable<ProviderWorkingHour> workingHours)
    {
        _context.ProviderWorkingHours.RemoveRange(workingHours);
    }

    public async Task AddWorkingHoursAsync(
        IEnumerable<ProviderWorkingHour> workingHours, CancellationToken cancellationToken = default)
    {
        await _context.ProviderWorkingHours.AddRangeAsync(workingHours, cancellationToken);
    }
    public async Task<IReadOnlyList<ProviderBlockedDay>> GetBlockedDaysByProviderAsync(
        Guid providerId, DateOnly? from = null, DateOnly? to = null, CancellationToken cancellationToken = default)
    {
        var query = _context.ProviderBlockedDays
            .AsNoTracking()
            .Where(b => b.ServiceProviderId == providerId);

        if (from.HasValue)
            query = query.Where(b => b.BlockedDate >= from.Value);

        if (to.HasValue)
            query = query.Where(b => b.BlockedDate <= to.Value);

        return await query
            .OrderBy(b => b.BlockedDate)
            .ThenBy(b => b.StartTime)
            .ToListAsync(cancellationToken);
    }
    public async Task<ProviderBlockedDay?> GetBlockedDayByIdAsync(
        Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.ProviderBlockedDays
            .FirstOrDefaultAsync(b => b.Id == id, cancellationToken);
    }

    public async Task AddBlockedDayAsync(
        ProviderBlockedDay blockedDay, CancellationToken cancellationToken = default)
    {
        await _context.ProviderBlockedDays.AddAsync(blockedDay, cancellationToken);
    }

    public void RemoveBlockedDay(ProviderBlockedDay blockedDay)
    {
        _context.ProviderBlockedDays.Remove(blockedDay);
    }
    ///////////////////////////////////////////
    public async Task<IReadOnlyList<ServiceCustomDuration>> GetCustomDurationsByProviderAsync(Guid providerId)
    {
        return await _context.ServiceCustomDurations
            .AsNoTracking()
            .Where(x => x.ServiceProviderId == providerId)
            .ToListAsync();
    }

    public async Task<ServiceCustomDuration?> GetCustomDurationForUpdateAsync(
        Guid providerId,
        Guid serviceOfferingId,
        DayOfWeek? dayOfWeek)
    {
        return await _context.ServiceCustomDurations
            .FirstOrDefaultAsync(x =>
                x.ServiceProviderId == providerId &&
                x.ServiceOfferingId == serviceOfferingId &&
                x.DayOfWeek == dayOfWeek);
    }

    public async Task<ServiceCustomDuration?> GetCustomDurationByIdAsync(Guid id)
    {
        return await _context.ServiceCustomDurations
            .FirstOrDefaultAsync(x => x.Id == id);
    }

    public async Task AddCustomDurationAsync(ServiceCustomDuration customDuration)
    {
        await _context.ServiceCustomDurations.AddAsync(customDuration);
    }

    public void RemoveCustomDuration(ServiceCustomDuration customDuration)
    {
        _context.ServiceCustomDurations.Remove(customDuration);
    }


}