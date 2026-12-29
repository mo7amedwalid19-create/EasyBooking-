using EasyBooking.Core.Entities;
using EasyBooking.Core.Enums;
using EasyBooking.Services.DTOs.Availability;
using EasyBooking.Services.Interfaces.Repository;
using EasyBooking.Services.Interfaces.Services;

namespace EasyBooking.Services.Services;

public class AvailabilityService : IAvailabilityService
{
    private readonly IServiceOfferingRepository _offeringRepository;
    private readonly IAvailabilityRepository _availabilityRepository;

    public AvailabilityService(
        IServiceOfferingRepository offeringRepository,
        IAvailabilityRepository availabilityRepository)
    {
        _offeringRepository = offeringRepository;
        _availabilityRepository = availabilityRepository;
    }

    public async Task<DailyAvailabilityDto> GetDailyAvailabilityAsync(
        Guid serviceOfferingId,
        DateOnly date,
        CancellationToken cancellationToken = default)
    {
        var offering = await _offeringRepository.GetByIdAsync(serviceOfferingId);

        if (offering is null ||
            !offering.IsActive ||
            offering.ServiceProvider is null ||
            offering.ServiceProvider.Status != ProviderApprovalStatus.Approved)
        {
            return new DailyAvailabilityDto { Date = date, IsAvailable = false };
        }

        return await BuildDailyAvailabilityAsync(offering, date, cancellationToken);
    }

    public async Task<IReadOnlyList<DailyAvailabilityDto>> GetAvailabilityRangeAsync(
        Guid serviceOfferingId,
        DateOnly startDate,
        DateOnly endDate,
        CancellationToken cancellationToken = default)
    {
        if (endDate < startDate)
            throw new ArgumentException("EndDate cannot be earlier than StartDate.");

        var offering = await _offeringRepository.GetByIdAsync(serviceOfferingId);

        if (offering is null ||
            !offering.IsActive ||
            offering.ServiceProvider is null ||
            offering.ServiceProvider.Status != ProviderApprovalStatus.Approved)
        {
            return Array.Empty<DailyAvailabilityDto>();
        }

        var results = new List<DailyAvailabilityDto>();
        for (var cursor = startDate; cursor <= endDate; cursor = cursor.AddDays(1))
        {
            results.Add(await BuildDailyAvailabilityAsync(offering, cursor, cancellationToken));
        }

        return results;
    }

    private async Task<DailyAvailabilityDto> BuildDailyAvailabilityAsync(
        ServiceOffering offering,
        DateOnly date,
        CancellationToken cancellationToken)
    {
        var providerId = offering.ServiceProviderId;
        var OfferingId = offering.Id;

        var blockedDays = await _availabilityRepository
            .GetBlockedDaysForDateAsync(providerId, date, cancellationToken);

        if (blockedDays.Any(b => b.IsFullDay))
        {
            return new DailyAvailabilityDto { Date = date, IsAvailable = false };
        }

        var workingDay = await _availabilityRepository
            .GetWorkingDayAsync(providerId, date.DayOfWeek, cancellationToken);

        if (workingDay is null || !workingDay.IsWorkingDay)
        {
            return new DailyAvailabilityDto { Date = date, IsAvailable = false };
        }

        var customDurations = await _availabilityRepository
            .GetCustomDurationsAsync(OfferingId, providerId, date.DayOfWeek, cancellationToken);

        int durationMinutes = ResolveDurationMinutes(customDurations, date.DayOfWeek, offering, workingDay);
        if (durationMinutes <= 0)
        {
            return new DailyAvailabilityDto { Date = date, IsAvailable = false };
        }

        var baseWindows = GetWorkingWindows(workingDay);

        var partialBlocks = blockedDays
            .Where(b => !b.IsFullDay && b.StartTime.HasValue && b.EndTime.HasValue && b.StartTime < b.EndTime)
            .Select(b => (Start: b.StartTime!.Value, End: b.EndTime!.Value))
            .ToList();
        var freeWindows = SubtractIntervals(baseWindows, partialBlocks);
        var slots = GenerateSlots(freeWindows, durationMinutes);

        return new DailyAvailabilityDto
        {
            Date = date,
            IsAvailable = slots.Count > 0,
            EffectiveDurationMinutes = durationMinutes,
            Slots = slots
        };
    }

    private static List<(TimeOnly Start, TimeOnly End)> GetWorkingWindows(ProviderWorkingDay workingDay)
    {
 
        if (workingDay.WorkingHours.Count > 0)
        {
            return workingDay.WorkingHours
                .Where(h => h.IsActive && h.StartTime < h.EndTime)
                .OrderBy(h => h.StartTime)
                .Select(h => (h.StartTime, h.EndTime))
                .ToList();
        }

        if (workingDay.StartTime < workingDay.EndTime)
        {
            return new List<(TimeOnly Start, TimeOnly End)> { (workingDay.StartTime, workingDay.EndTime) };
        }

        return new List<(TimeOnly Start, TimeOnly End)>();
    }

    private static int ResolveDurationMinutes(
        IReadOnlyList<ServiceCustomDuration> customDurations,
        DayOfWeek dayOfWeek,
        ServiceOffering offering,
        ProviderWorkingDay workingDay)
    {
        var daySpecific = customDurations.FirstOrDefault(d => d.DayOfWeek == dayOfWeek);
        if (daySpecific is not null && daySpecific.DurationMinutes > 0)
            return daySpecific.DurationMinutes;

        var generalCustom = customDurations.FirstOrDefault(d => d.DayOfWeek is null);
        if (generalCustom is not null && generalCustom.DurationMinutes > 0)
            return generalCustom.DurationMinutes;

        if (offering.DurationMinutes > 0)
            return offering.DurationMinutes;

        return workingDay.DefaultSlotDurationMinutes;
    }

    private static List<(TimeOnly Start, TimeOnly End)> SubtractIntervals(
        List<(TimeOnly Start, TimeOnly End)> baseIntervals,
        List<(TimeOnly Start, TimeOnly End)> blocks)
    {
        var current = baseIntervals;

        foreach (var block in blocks)
        {
            var nextList = new List<(TimeOnly Start, TimeOnly End)>();
            foreach (var interval in current)
            {
                if (block.End <= interval.Start || block.Start >= interval.End)
                {
                    nextList.Add(interval);
                    continue;
                }

                if (block.Start > interval.Start)
                    nextList.Add((interval.Start, block.Start));

                if (block.End < interval.End)
                    nextList.Add((block.End, interval.End));
            }
            current = nextList;
        }

        return current;
    }

    private static List<TimeSlotDto> GenerateSlots(
        List<(TimeOnly Start, TimeOnly End)> freeWindows,
        int durationMinutes)
    {
        var slots = new List<TimeSlotDto>();

        foreach (var (start, end) in freeWindows)
        {
            var cursor = start;
            while (cursor.AddMinutes(durationMinutes) <= end)
            {
                var next = cursor.AddMinutes(durationMinutes);
                if (next < cursor) break;

                slots.Add(new TimeSlotDto
                {
                    StartTime = cursor,
                    EndTime = next,
                    IsAvailable = true
                });

                cursor = next;
            }
        }

        return slots;
    }
}
