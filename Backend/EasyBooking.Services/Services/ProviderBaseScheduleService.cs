using EasyBooking.Core.Entities;
using EasyBooking.Core.Enums;
 
using EasyBooking.Services.DTOs.Availability;
 
using EasyBooking.Services.Interfaces.Repository;

namespace EasyBooking.Services.Services;

public sealed class ProviderBaseScheduleService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IAvailabilityRepository _availabilityRepository;
    private readonly IServiceOfferingRepository _serviceOfferingRepository;

    public ProviderBaseScheduleService(
        IUnitOfWork unitOfWork,
        IAvailabilityRepository availabilityRepository,IServiceOfferingRepository serviceOfferingRepository)
    {
        _unitOfWork = unitOfWork;
        _availabilityRepository = availabilityRepository;
        _serviceOfferingRepository = serviceOfferingRepository;
    }

    public async Task<IReadOnlyList<WorkingDayResponseDto>> GetWorkingDaysAsync(
        string userId, CancellationToken cancellationToken = default)
    {
        var provider = await ResolveProviderAsync(userId, requireNotRejected: false, cancellationToken);
        var days = await _availabilityRepository.GetWorkingDaysByProviderAsync(provider.Id, cancellationToken);
        return days.Select(MapWorkingDay).ToList();
    }

    public async Task<WorkingDayResponseDto> UpsertWorkingDayAsync(
        string userId,
        DayOfWeek dayOfWeek,
        SingleDayScheduleInputDto dto,
        CancellationToken cancellationToken = default)
    {
        var provider = await ResolveProviderAsync(userId, requireNotRejected: true, cancellationToken);

        ValidateDaySchedule(
            dayOfWeek,
            dto.IsWorkingDay,
            dto.StartTime,
            dto.EndTime,
            dto.DefaultSlotDurationMinutes,
            dto.WorkingHours,
            out var start,
            out var end,
            out var shifts);

        var saved = await SaveWorkingDayAsync(
            provider.Id,
            dayOfWeek,
            dto.IsWorkingDay,
            start,
            end,
            dto.DefaultSlotDurationMinutes,
            dto.WorkingHours is not null,
            shifts,
            cancellationToken);

        await _unitOfWork.CompleteAsync( );
        return MapWorkingDay(saved);
    }

    public async Task<IReadOnlyList<WorkingDayResponseDto>> UpsertWeeklyScheduleAsync(
        string userId, WeeklyScheduleInputDto dto, CancellationToken cancellationToken = default)
    {
        var provider = await ResolveProviderAsync(userId, requireNotRejected: true, cancellationToken);

        var seenDays = new HashSet<DayOfWeek>();
        var validatedDays = new List<(
            WeeklyDayScheduleInputDto Day,
            TimeOnly? Start,
            TimeOnly? End,
            List<ProviderWorkingHour> Shifts,
            bool HasExplicitShifts)>();

        foreach (var day in dto.Days)
        {

            if (!seenDays.Add(day.DayOfWeek))
                throw new ArgumentException($"Duplicate DayOfWeek '{day.DayOfWeek}' in weekly schedule.");

            ValidateDaySchedule(
                day.DayOfWeek,
                day.IsWorkingDay,
                day.StartTime,
                day.EndTime,
                day.DefaultSlotDurationMinutes,
                day.WorkingHours,
                out var start,
                out var end,
                out var shifts);
            
            validatedDays.Add((day, start, end, shifts, day.WorkingHours is not null));
        }

        var response = new List<WorkingDayResponseDto>(validatedDays.Count);
        foreach (var item in validatedDays)
        {
            var saved = await SaveWorkingDayAsync(
                provider.Id,
                item.Day.DayOfWeek,
                item.Day.IsWorkingDay,
                item.Start,
                item.End,
                item.Day.DefaultSlotDurationMinutes,
                item.HasExplicitShifts,
                item.Shifts,
                cancellationToken);

            response.Add(MapWorkingDay(saved));
        }

        await _unitOfWork.CompleteAsync();
        return response;
    }

    public async Task<IReadOnlyList<BlockedDayResponseDto>> GetBlockedDaysAsync(
        string userId,
        DateOnly? from = null,
        DateOnly? to = null,
        CancellationToken cancellationToken = default)
    {
        var provider = await ResolveProviderAsync(userId, requireNotRejected: false, cancellationToken);

        if (from.HasValue && to.HasValue && to.Value < from.Value)
            throw new ArgumentException("'to' date must be on or after 'from' date.");

        var list = await _availabilityRepository.GetBlockedDaysByProviderAsync(
            provider.Id, from, to, cancellationToken);

        return list.Select(MapBlockedDay).ToList();
    }

    public async Task<BlockedDayResponseDto> CreateBlockedDayAsync(
        string userId, BlockedDayInputDto dto, CancellationToken cancellationToken = default)
    {
        var provider = await ResolveProviderAsync(userId, requireNotRejected: true, cancellationToken);

        ValidateBlockedWindow(dto, out var startTime, out var endTime);

        await EnsureNoBlockedDayConflictAsync(
            provider.Id,
            dto.BlockedDate,
            dto.IsFullDay,
            startTime,
            endTime,
            excludeId: null,
            cancellationToken);

        var entity = new ProviderBlockedDay
        {
            Id = Guid.NewGuid(),
            ServiceProviderId = provider.Id,
            BlockedDate = dto.BlockedDate,
            IsFullDay = dto.IsFullDay,
            StartTime = startTime,
            EndTime = endTime,
            Reason = string.IsNullOrWhiteSpace(dto.Reason) ? null : dto.Reason.Trim()
        };

        await _availabilityRepository.AddBlockedDayAsync(entity, cancellationToken);
        await _unitOfWork.CompleteAsync( );

        return MapBlockedDay(entity);
    }

    public async Task DeleteBlockedDayAsync(
        string userId, Guid id, CancellationToken cancellationToken = default)
    {
        var provider = await ResolveProviderAsync(userId, requireNotRejected: true, cancellationToken);

        var entity = await _availabilityRepository.GetBlockedDayByIdAsync(id, cancellationToken)
            ?? throw new KeyNotFoundException("Blocked day not found.");

        if (entity.ServiceProviderId != provider.Id)
            throw new UnauthorizedAccessException("You do not own this blocked day.");

        _availabilityRepository.RemoveBlockedDay(entity);
        await _unitOfWork.CompleteAsync();
    }

    private async Task<ServiceProviderProfile> ResolveProviderAsync(
        string userId, bool requireNotRejected, CancellationToken cancellationToken)
    {
        var matches = await _unitOfWork.Repository<ServiceProviderProfile>()
            .FindAsync(p => p.UserId == userId)
             ;
        var provider = matches.FirstOrDefault()
        ?? throw new KeyNotFoundException("Provider profile not found.");

        if (requireNotRejected && provider.Status == ProviderApprovalStatus.Rejected)
            throw new UnauthorizedAccessException("Rejected provider accounts cannot update schedule.");

        return  provider;
    }

    private static void ValidateDaySchedule(
        DayOfWeek dayOfWeek,
        bool isWorkingDay,
        TimeOnly? startTime,
        TimeOnly? endTime,
        int defaultSlotDurationMinutes,
        IReadOnlyList<ShiftWindowInputDto>? workingHours,
        out TimeOnly? effectiveStart,
        out TimeOnly? effectiveEnd,
        out List<ProviderWorkingHour> shifts)
    {
        effectiveStart = null;
        effectiveEnd = null;
        shifts = [];

        if (defaultSlotDurationMinutes is < 1 or > 1440)
            throw new ArgumentException($"DefaultSlotDurationMinutes must be between 1 and 1440 on {dayOfWeek}.");

        if (!isWorkingDay)
        {
            effectiveStart = startTime;
            effectiveEnd = endTime;
            return;
        }

        if (workingHours is { Count: > 0 })
        {
            var activeWindows = new List<(TimeOnly Start, TimeOnly End)>();
            foreach (var wh in workingHours)
            {
                if (wh.StartTime >= wh.EndTime)
                    throw new ArgumentException($"Shift StartTime must be before EndTime on {dayOfWeek}.");

                if (wh.IsActive)
                    activeWindows.Add((wh.StartTime, wh.EndTime));
            }

            if (activeWindows.Count == 0)
                throw new ArgumentException($"At least one active shift is required on {dayOfWeek}.");

            var ordered = activeWindows.OrderBy(x => x.Start).ThenBy(x => x.End).ToList();
            for (var i = 1; i < ordered.Count; i++)
            {
                if (ordered[i].Start < ordered[i - 1].End)
                    throw new ArgumentException($"Active shifts overlap on {dayOfWeek}.");
            }

            effectiveStart = ordered.Min(x => x.Start);
            effectiveEnd = ordered.Max(x => x.End);
            shifts = workingHours.Select(wh => new ProviderWorkingHour
            {
                Id = Guid.NewGuid(),
                StartTime = wh.StartTime,
                EndTime = wh.EndTime,
                IsActive = wh.IsActive
            }).ToList();

            return;
        }

        if (!startTime.HasValue || !endTime.HasValue || startTime.Value >= endTime.Value)
            throw new ArgumentException($"Valid StartTime and EndTime (StartTime < EndTime) are required on {dayOfWeek}.");

        effectiveStart = startTime.Value;
        effectiveEnd = endTime.Value;
    }

    private async Task<ProviderWorkingDay> SaveWorkingDayAsync(
        Guid providerId,
        DayOfWeek dayOfWeek,
        bool isWorkingDay,
        TimeOnly? start,
        TimeOnly? end,
        int defaultSlotDurationMinutes,
        bool hasExplicitShifts,
        List<ProviderWorkingHour> shifts,
        CancellationToken cancellationToken)
    {
        var safeStart = start ?? TimeOnly.MinValue;
        var safeEnd = end ?? TimeOnly.MinValue;

        var existing = await _availabilityRepository.GetWorkingDayForUpdateAsync(
            providerId, dayOfWeek, cancellationToken);

        if (existing is null)
        {
            var created = new ProviderWorkingDay
            {
                Id = Guid.NewGuid(),
                ServiceProviderId = providerId,
                DayOfWeek = dayOfWeek,
                IsWorkingDay = isWorkingDay,
                StartTime = safeStart,
                EndTime = safeEnd,
                DefaultSlotDurationMinutes = defaultSlotDurationMinutes
            };

            await _availabilityRepository.AddWorkingDayAsync(created, cancellationToken);

            if (isWorkingDay && hasExplicitShifts && shifts.Count > 0)
            {
                foreach (var s in shifts)
                {
                    s.ProviderWorkingDayId = created.Id;
                }

                await _availabilityRepository.AddWorkingHoursAsync(shifts, cancellationToken);
                created.WorkingHours = shifts;
            }

            return created;
        }

        existing.IsWorkingDay = isWorkingDay;
        existing.StartTime = safeStart;
        existing.EndTime = safeEnd;
        existing.DefaultSlotDurationMinutes = defaultSlotDurationMinutes;

        if (existing.WorkingHours.Count > 0)
        {
            _availabilityRepository.RemoveWorkingHours(existing.WorkingHours);
            existing.WorkingHours.Clear();
        }

        if (isWorkingDay && hasExplicitShifts && shifts.Count > 0)
        {
            foreach (var s in shifts)
            {
                s.ProviderWorkingDayId = existing.Id;
            }

            await _availabilityRepository.AddWorkingHoursAsync(shifts, cancellationToken);
            existing.WorkingHours = shifts;
        }

        return existing;
    }

    private static void ValidateBlockedWindow(
        BlockedDayInputDto dto, out TimeOnly? start, out TimeOnly? end)
    {
        if (dto.IsFullDay)
        {
            start = null;
            end = null;
            return;
        }

        if (!dto.StartTime.HasValue || !dto.EndTime.HasValue || dto.StartTime.Value >= dto.EndTime.Value)
            throw new ArgumentException("Partial-day blocks require StartTime < EndTime.");

        start = dto.StartTime.Value;
        end = dto.EndTime.Value;
    }

    private async Task EnsureNoBlockedDayConflictAsync(
        Guid providerId,
        DateOnly blockedDate,
        bool isFullDay,
        TimeOnly? startTime,
        TimeOnly? endTime,
        Guid? excludeId,
        CancellationToken cancellationToken)
    {
        var onDate = await _availabilityRepository.GetBlockedDaysByProviderAsync(
            providerId, blockedDate, blockedDate, cancellationToken);

        var peers = excludeId.HasValue
            ? onDate.Where(b => b.Id != excludeId.Value).ToList()
            : onDate.ToList();

        if (peers.Count == 0)
            return;

        if (peers.Any(b => b.IsFullDay))
            throw new InvalidOperationException($"Date {blockedDate:yyyy-MM-dd} is already blocked for the full day.");

        if (isFullDay)
            throw new InvalidOperationException($"Cannot block full day {blockedDate:yyyy-MM-dd} when partial blocks already exist.");

        foreach (var p in peers)
        {
            if (p.StartTime.HasValue && p.EndTime.HasValue &&
                p.StartTime.Value < endTime!.Value && startTime!.Value < p.EndTime.Value)
            {
                throw new InvalidOperationException(
                    $"Block {startTime:HH:mm}-{endTime:HH:mm} overlaps existing block on {blockedDate:yyyy-MM-dd}.");
            }
        }
    }

    private static WorkingDayResponseDto MapWorkingDay(ProviderWorkingDay day) => new()
    {
        Id = day.Id,
        DayOfWeek = day.DayOfWeek,
        IsWorkingDay = day.IsWorkingDay,
        StartTime = day.StartTime,
        EndTime = day.EndTime,
        DefaultSlotDurationMinutes = day.DefaultSlotDurationMinutes,
        WorkingHours = day.WorkingHours
            .OrderBy(h => h.StartTime)
            .Select(h => new WorkingHourResponseDto
            {
                Id = h.Id,
                StartTime = h.StartTime,
                EndTime = h.EndTime,
                IsActive = h.IsActive
            })
            .ToList()
    };

    private static BlockedDayResponseDto MapBlockedDay(ProviderBlockedDay b) => new()
    {
        Id = b.Id,
        BlockedDate = b.BlockedDate,
        IsFullDay = b.IsFullDay,
        StartTime = b.StartTime,
        EndTime = b.EndTime,
        Reason = b.Reason
    };

    // customDurations
    public async Task<IReadOnlyList<ServiceCustomDurationResponseDto>> GetCustomDurationsAsync(
    string userId, CancellationToken cancellationToken = default)
    {
        var provider = await ResolveProviderAsync(userId, requireNotRejected: false,cancellationToken);

        var rules = await _availabilityRepository.GetCustomDurationsByProviderAsync(provider.Id);

        return rules
            .OrderBy(r => r.ServiceOfferingId)
            .ThenBy(r => r.DayOfWeek.HasValue) // العام (null) أولاً ثم الأيام المحددة
            .ThenBy(r => r.DayOfWeek)
            .Select(MapCustomDuration)
            .ToList();
    }

    public async Task<(ServiceCustomDurationResponseDto Item, bool IsCreated)> UpsertCustomDurationAsync(
        string userId,
        UpsertCustomDurationInputDto dto, CancellationToken cancellationToken = default)
    {
        var provider = await ResolveProviderAsync(userId, requireNotRejected: true, cancellationToken);

        if (dto.DurationMinutes <= 0 || dto.DurationMinutes > 480)
            throw new ArgumentException("DurationMinutes must be between 1 and 480 minutes.");

        var service = await _serviceOfferingRepository.GetByIdAsync(dto.ServiceOfferingId);

        if (service is null || service.ServiceProviderId != provider.Id)
            throw new KeyNotFoundException("Service offering not found or does not belong to the current provider.");

        var existing = await _availabilityRepository.GetCustomDurationForUpdateAsync(
            provider.Id,
            dto.ServiceOfferingId,
            dto.DayOfWeek);

        if (existing is not null)
        {
            existing.DurationMinutes = dto.DurationMinutes;
            await _unitOfWork.CompleteAsync();

            return (MapCustomDuration(existing), false);
        }

        var created = new ServiceCustomDuration
        {
            Id = Guid.NewGuid(),
            ServiceProviderId = provider.Id,
            ServiceOfferingId = dto.ServiceOfferingId,
            DayOfWeek = dto.DayOfWeek,
            DurationMinutes = dto.DurationMinutes
        };

        await _availabilityRepository.AddCustomDurationAsync(created);
        await _unitOfWork.CompleteAsync();
        return (MapCustomDuration(created), true);


    }

    public async Task DeleteCustomDurationAsync(
        string userId,
        Guid customDurationId, CancellationToken cancellationToken = default)
    {
        var provider = await ResolveProviderAsync(userId, requireNotRejected: true,cancellationToken);

        var rule = await _availabilityRepository.GetCustomDurationByIdAsync(customDurationId);

        if (rule is null || rule.ServiceProviderId != provider.Id)
            throw new KeyNotFoundException("Custom duration rule not found.");

        _availabilityRepository.RemoveCustomDuration(rule);
        await _unitOfWork.CompleteAsync();
    }

    private static ServiceCustomDurationResponseDto MapCustomDuration(ServiceCustomDuration entity) => new()
    {
        Id = entity.Id,
        ServiceOfferingId = entity.ServiceOfferingId,
        DayOfWeek = entity.DayOfWeek,
        DurationMinutes = entity.DurationMinutes
    };
}