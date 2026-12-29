using System.ComponentModel.DataAnnotations;

namespace EasyBooking.Services.DTOs.Availability;

// --- Input DTOs ---

public sealed class ShiftWindowInputDto
{
    public TimeOnly StartTime { get; set; }
    public TimeOnly EndTime { get; set; }
    public bool IsActive { get; set; } = true;
}

public sealed class SingleDayScheduleInputDto
{
    public bool IsWorkingDay { get; set; }
    public TimeOnly? StartTime { get; set; }
    public TimeOnly? EndTime { get; set; }

    [Range(1, 1440)]
    public int DefaultSlotDurationMinutes { get; set; } = 30;

    public List<ShiftWindowInputDto>? WorkingHours { get; set; }
}

public sealed class WeeklyDayScheduleInputDto
{
    public DayOfWeek DayOfWeek { get; set; }
    public bool IsWorkingDay { get; set; }
    public TimeOnly? StartTime { get; set; }
    public TimeOnly? EndTime { get; set; }

    [Range(1, 1440)]
    public int DefaultSlotDurationMinutes { get; set; } = 30;

    public List<ShiftWindowInputDto>? WorkingHours { get; set; }
}

public sealed class WeeklyScheduleInputDto
{
    [Required, MinLength(1)]
    public List<WeeklyDayScheduleInputDto> Days { get; set; } = [];
}

public sealed class BlockedDayInputDto
{
    [Required]
    public DateOnly BlockedDate { get; set; }

    public bool IsFullDay { get; set; } = true;
    public TimeOnly? StartTime { get; set; }
    public TimeOnly? EndTime { get; set; }

    [MaxLength(200)]
    public string? Reason { get; set; }
}

// --- Response DTOs ---

public sealed class WorkingHourResponseDto
{
    public Guid Id { get; set; }
    public TimeOnly StartTime { get; set; }
    public TimeOnly EndTime { get; set; }
    public bool IsActive { get; set; }
}

public sealed class WorkingDayResponseDto
{
    public Guid Id { get; set; }
    public DayOfWeek DayOfWeek { get; set; }
    public bool IsWorkingDay { get; set; }
    public TimeOnly? StartTime { get; set; }
    public TimeOnly? EndTime { get; set; }
    public int DefaultSlotDurationMinutes { get; set; }
    public List<WorkingHourResponseDto> WorkingHours { get; set; } = [];
}

public sealed class BlockedDayResponseDto
{
    public Guid Id { get; set; }
    public DateOnly BlockedDate { get; set; }
    public bool IsFullDay { get; set; }
    public TimeOnly? StartTime { get; set; }
    public TimeOnly? EndTime { get; set; }
    public string? Reason { get; set; }
}
public class UpsertCustomDurationInputDto
{
    public Guid ServiceOfferingId { get; set; }
    public DayOfWeek? DayOfWeek { get; set; }
    public int DurationMinutes { get; set; }
}

public class ServiceCustomDurationResponseDto
{
    public Guid Id { get; set; }
    public Guid ServiceOfferingId { get; set; }
    public DayOfWeek? DayOfWeek { get; set; }
    public int DurationMinutes { get; set; }
}