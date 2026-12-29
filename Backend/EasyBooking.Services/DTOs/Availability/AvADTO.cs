namespace EasyBooking.Services.DTOs.Availability;

public class TimeSlotDto
{
    public TimeOnly StartTime { get; set; }
    public TimeOnly EndTime { get; set; }
    public bool IsAvailable { get; set; } = true;
}

public class DailyAvailabilityDto
{
    public DateOnly Date { get; set; }
    public bool IsAvailable { get; set; }
    public int EffectiveDurationMinutes { get; set; }
    public List<TimeSlotDto> Slots { get; set; } = new();
}