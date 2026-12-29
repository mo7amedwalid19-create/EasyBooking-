namespace EasyBooking.Core.Entities;

public class ProviderWorkingDay
{
    public Guid Id { get; set; }
    public Guid ServiceProviderId { get; set; }
    public DayOfWeek DayOfWeek { get; set; }
    public bool IsWorkingDay { get; set; } = true;
    public TimeOnly StartTime { get; set; }
    public TimeOnly EndTime { get; set; }
    public int DefaultSlotDurationMinutes { get; set; } = 30;

    public ServiceProviderProfile ServiceProvider { get; set; } = null!;
    public ICollection<ProviderWorkingHour> WorkingHours { get; set; } = new List<ProviderWorkingHour>();
}

public class ProviderWorkingHour
{
    public Guid Id { get; set; }
    public Guid ProviderWorkingDayId { get; set; }
    public TimeOnly StartTime { get; set; }
    public TimeOnly EndTime { get; set; }
    public bool IsActive { get; set; } = true;

    public ProviderWorkingDay ProviderWorkingDay { get; set; } = null!;
}

public class ServiceCustomDuration
{
    public Guid Id { get; set; }
    public Guid ServiceOfferingId { get; set; }
    public Guid ServiceProviderId { get; set; }
    public DayOfWeek? DayOfWeek { get; set; }
    public int DurationMinutes { get; set; }
    public ServiceOffering ServiceOffering { get; set; } = null!;
    public ServiceProviderProfile ServiceProvider { get; set; } = null!;
 
}

public class ProviderBlockedDay
{
    public Guid Id { get; set; }
    public Guid ServiceProviderId { get; set; }
    public DateOnly BlockedDate { get; set; }
    public bool IsFullDay { get; set; } = true;
    public TimeOnly? StartTime { get; set; }
    public TimeOnly? EndTime { get; set; }
    public string? Reason { get; set; }

    public ServiceProviderProfile ServiceProvider { get; set; } = null!;
}