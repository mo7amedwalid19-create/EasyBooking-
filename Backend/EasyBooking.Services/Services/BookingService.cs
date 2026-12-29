using EasyBooking.Core.Entities;
using EasyBooking.Core.Enums;
using EasyBooking.Services.DTOs.Booking;
using EasyBooking.Services.Interfaces.Repository;
using EasyBooking.Services.Interfaces.Services;
using Microsoft.EntityFrameworkCore;
using System.Data;

namespace EasyBooking.Services.Services;

public class BookingService : IBookingService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IServiceOfferingRepository _offeringRepository;
    private readonly IAvailabilityRepository _availabilityRepository;

    public BookingService(
        IUnitOfWork unitOfWork,
        IServiceOfferingRepository offeringRepository,
        IAvailabilityRepository availabilityRepository)
    {
        _unitOfWork = unitOfWork;
        _offeringRepository = offeringRepository;
        _availabilityRepository = availabilityRepository;
    }

    public async Task<BookingResponseDto> CreateBookingAsync(
        string customerId,
        CreateBookingRequestDto dto,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(customerId))
            throw new UnauthorizedAccessException("Invalid customer identifier.");

        var offering = await _offeringRepository.GetByIdAsync(dto.ServiceOfferingId);

        if (offering is null || !offering.IsActive)
            throw new ArgumentException("Selected service offering was not found or is inactive.");

        var providerProfile = offering.ServiceProvider
            ?? await _unitOfWork.Repository<ServiceProviderProfile>().GetByIdAsync(offering.ServiceProviderId);

        if (providerProfile is null || providerProfile.Status != ProviderApprovalStatus.Approved)
            throw new InvalidOperationException("Service provider is not approved to accept bookings.");

        if (dto.AppointmentDate <= DateTime.UtcNow)
            throw new ArgumentException("Appointment date must be in the future.");

        var customers = await _unitOfWork.Repository<AppUser>()
            .FindAsync(u => u.Id == customerId);
        var customer = customers.FirstOrDefault();

        if (customer is null)
            throw new UnauthorizedAccessException("Customer account not found.");

        await using var transaction = await _unitOfWork.BeginTransactionAsync(
       IsolationLevel.Serializable,
       cancellationToken);

        try
        {
            var durationMinutes = await ResolveDurationMinutesAsync(
                offering,
                providerProfile.Id,
                dto.AppointmentDate.DayOfWeek,
                cancellationToken);

            var requestedStart = dto.AppointmentDate;
            var requestedEnd = requestedStart.AddMinutes(durationMinutes);

            await EnsureWithinProviderAvailabilityAsync(
                providerProfile.Id,
                requestedStart,
                requestedEnd,
                cancellationToken);

            await EnsureNoConflictingBookingAsync(
                providerProfile.Id,
                requestedStart,
                requestedEnd,
                excludeBookingId: null,
                cancellationToken);

            var booking = new Booking
            {
                AppointmentDate = dto.AppointmentDate,
                Status = BookingStatus.Pending,
                Notes = string.IsNullOrWhiteSpace(dto.Notes) ? null : dto.Notes.Trim(),
                CreatedAt = DateTime.UtcNow,
                CustomerId = customerId,
                ServiceProviderProfileId = providerProfile.Id,
                ServiceOfferingId = offering.Id
            };

            await _unitOfWork.Repository<Booking>().AddAsync(booking);
            await _unitOfWork.CompleteAsync();
            await transaction.CommitAsync(cancellationToken);

            return MapToResponseDto(booking, customer, providerProfile, offering, durationMinutes);
        }
        catch (DbUpdateConcurrencyException)
        {
            await SafeRollbackAsync(transaction, cancellationToken);
            throw new InvalidOperationException("The booking was modified concurrently. Please try again.");
        }
        catch (DbUpdateException)
        {
            await SafeRollbackAsync(transaction, cancellationToken);
            throw new InvalidOperationException("This time slot conflicts with an existing booking.");
        }
        catch
        {
            await SafeRollbackAsync(transaction, cancellationToken);
            throw;
        }
    }

    public async Task<BookingResponseDto> ReviewBookingAsync(
        string providerUserId,
        int bookingId,
        BookingDecisionDto dto,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(providerUserId))
            throw new UnauthorizedAccessException("Invalid provider identifier.");

        var providers = await _unitOfWork.Repository<ServiceProviderProfile>()
            .FindAsync(p => p.UserId == providerUserId);
        var providerProfile = providers.FirstOrDefault();

        if (providerProfile is null)
            throw new UnauthorizedAccessException("Provider profile not found.");

        var bookings = await _unitOfWork.Repository<Booking>()
            .FindAsync(b => b.Id == bookingId);
        var booking = bookings.FirstOrDefault();

        if (booking is null)
            throw new KeyNotFoundException("Booking not found.");

        if (booking.ServiceProviderProfileId != providerProfile.Id)
            throw new UnauthorizedAccessException("You are not authorized to review this booking.");

        if (booking.Status != BookingStatus.Pending)
            throw new InvalidOperationException($"Only pending bookings can be reviewed. Current status: {booking.Status}.");

        var offering = await _offeringRepository.GetByIdAsync(booking.ServiceOfferingId);

        if (offering is null)
            throw new KeyNotFoundException("Associated service offering not found.");

        var customers = await _unitOfWork.Repository<AppUser>()
            .FindAsync(u => u.Id == booking.CustomerId);
        var customer = customers.FirstOrDefault();

        if (customer is null)
            throw new KeyNotFoundException("Customer not found.");

        var durationMinutes = await ResolveDurationMinutesAsync(
            offering,
            providerProfile.Id,
            booking.AppointmentDate.DayOfWeek,
            cancellationToken);

        if (dto.Approve)
        {
            await using var transaction = await _unitOfWork.BeginTransactionAsync(
        IsolationLevel.Serializable,
        cancellationToken);

            try
            {
                var start = booking.AppointmentDate;
                var end = start.AddMinutes(durationMinutes);

                await EnsureWithinProviderAvailabilityAsync(
                    providerProfile.Id,
                    start,
                    end,
                    cancellationToken);

                await EnsureNoConflictingBookingAsync(
                    providerProfile.Id,
                    start,
                    end,
                    excludeBookingId: booking.Id,
                    cancellationToken);

                booking.Status = BookingStatus.Confirmed;

                if (!string.IsNullOrWhiteSpace(dto.Notes))
                    booking.Notes = dto.Notes.Trim();

                _unitOfWork.Repository<Booking>().Update(booking);
                await _unitOfWork.CompleteAsync();
                await transaction.CommitAsync(cancellationToken);
            }
            catch (DbUpdateConcurrencyException)
            {
                await SafeRollbackAsync(transaction, cancellationToken);
                throw new InvalidOperationException("The booking was modified concurrently. Please refresh and try again.");
            }
            catch (DbUpdateException)
            {
                await SafeRollbackAsync(transaction, cancellationToken);
                throw new InvalidOperationException("This time slot conflicts with an already confirmed booking.");
            }
            catch
            {
                await SafeRollbackAsync(transaction, cancellationToken);
                throw;
            }
        }
        else
        {
            booking.Status = BookingStatus.Cancelled;

            if (!string.IsNullOrWhiteSpace(dto.Notes))
                booking.Notes = dto.Notes.Trim();

            _unitOfWork.Repository<Booking>().Update(booking);
            await _unitOfWork.CompleteAsync();
        }

        return MapToResponseDto(booking, customer, providerProfile, offering, durationMinutes);
    }

    private async Task<int> ResolveDurationMinutesAsync(
        ServiceOffering offering,
        Guid providerProfileId,
        DayOfWeek dayOfWeek,
        CancellationToken cancellationToken)
    {
        var customDurations = await _availabilityRepository.GetCustomDurationsAsync(
            offering.Id,
            providerProfileId,
            dayOfWeek,
            cancellationToken);

        var daySpecific = customDurations.FirstOrDefault(d => d.DayOfWeek == dayOfWeek);
        var generalCustom = customDurations.FirstOrDefault(d => d.DayOfWeek == null);

        var resolved = daySpecific?.DurationMinutes
            ?? generalCustom?.DurationMinutes
            ?? offering.DurationMinutes;

        return resolved > 0 ? resolved : 30;
    }

    private async Task EnsureWithinProviderAvailabilityAsync(
        Guid providerProfileId,
        DateTime requestedStart,
        DateTime requestedEnd,
        CancellationToken cancellationToken)
    {
        var dateOnly = DateOnly.FromDateTime(requestedStart);
        var startTime = TimeOnly.FromDateTime(requestedStart);
        var endTime = TimeOnly.FromDateTime(requestedEnd);

        var blockedDays = await _availabilityRepository.GetBlockedDaysForDateAsync(
            providerProfileId,
            dateOnly,
            cancellationToken);

        foreach (var blocked in blockedDays)
        {
            if (blocked.StartTime is null || blocked.EndTime is null)
            {
                throw new InvalidOperationException("The provider is unavailable on the selected date.");
            }

            if (blocked.StartTime.Value < endTime && blocked.EndTime.Value > startTime)
            {
                throw new InvalidOperationException("The requested time falls within a blocked period.");
            }
        }

        var workingDay = await _availabilityRepository.GetWorkingDayAsync(
            providerProfileId,
            requestedStart.DayOfWeek,
            cancellationToken);

        if (workingDay is null || !workingDay.IsWorkingDay)
        {
            throw new InvalidOperationException("The provider does not work on the selected day.");
        }

        var activeHours = workingDay.WorkingHours?.Where(h => h.IsActive).ToList() ?? [];
        if (activeHours.Count == 0)
        {
            throw new InvalidOperationException("No active working hours configured for the selected day.");
        }

        if (DateOnly.FromDateTime(requestedEnd) != dateOnly && requestedEnd.TimeOfDay != TimeSpan.Zero)
        {
            throw new InvalidOperationException("Appointments cannot span across two days.");
        }

        var fitsAnyShift = activeHours.Any(h =>
            startTime >= h.StartTime &&
            (endTime <= h.EndTime || h.EndTime == TimeOnly.MinValue));

        if (!fitsAnyShift)
        {
            throw new InvalidOperationException("The requested time is outside the provider's working hours.");
        }
    }

    private async Task EnsureNoConflictingBookingAsync(
        Guid providerProfileId,
        DateTime requestedStart,
        DateTime requestedEnd,
        int? excludeBookingId,
        CancellationToken cancellationToken = default)
    {
        var providerBookings = await _unitOfWork.Repository<Booking>()
            .FindAsync(b =>
                b.ServiceProviderProfileId == providerProfileId &&
                (b.Status == BookingStatus.Pending || b.Status == BookingStatus.Confirmed) &&
                (!excludeBookingId.HasValue || b.Id != excludeBookingId.Value));

        if (providerBookings.Count == 0)
            return;

        var offeringIds = providerBookings
            .Select(b => b.ServiceOfferingId)
            .Distinct()
            .ToList();

        var offerings = await _offeringRepository.GetByIdsAsync(offeringIds, cancellationToken);

        var durationsByOfferingId = offerings
            .ToDictionary(o => o.Id, o => o.DurationMinutes > 0 ? o.DurationMinutes : 30);

        foreach (var existing in providerBookings)
        {
            var existingDuration = durationsByOfferingId.TryGetValue(existing.ServiceOfferingId, out var d) ? d : 30;
            var existingStart = existing.AppointmentDate;
            var existingEnd = existingStart.AddMinutes(existingDuration);

            if (existingStart < requestedEnd && existingEnd > requestedStart)
            {
                throw new InvalidOperationException(
                    $"Requested time conflicts with an existing {existing.Status} booking starting at {existingStart:yyyy-MM-dd HH:mm} UTC.");
            }
        }
    }

    private static BookingResponseDto MapToResponseDto(
        Booking booking,
        AppUser customer,
        ServiceProviderProfile provider,
        ServiceOffering offering,
        int effectiveDurationMinutes)
    {
        return new BookingResponseDto
        {
            Id = booking.Id,
            AppointmentDate = booking.AppointmentDate,
            Status = booking.Status,
            StatusName = booking.Status.ToString(),
            Notes = booking.Notes,
            CreatedAt = booking.CreatedAt,
            CustomerId = booking.CustomerId,
            CustomerName = customer.FullName ?? customer.UserName ?? customer.Email ?? string.Empty,
            ServiceProviderProfileId = booking.ServiceProviderProfileId,
            ProviderBusinessName = provider.BusinessName,
            ServiceOfferingId = booking.ServiceOfferingId,
            ServiceName = offering.Name,
            DurationMinutes = effectiveDurationMinutes,
            Price = offering.Price
        };
    }
    private static async Task SafeRollbackAsync(
    Microsoft.EntityFrameworkCore.Storage.IDbContextTransaction transaction,
    CancellationToken cancellationToken)
    {
        try
        {
            await transaction.RollbackAsync(cancellationToken);
        }
        catch
        {
            // تجاهل فشل التراجع إذا كانت المعاملة أُنهيت بالفعل من جهة قاعدة البيانات
        }
    }
    //////////////////////////////
    public async Task<BookingResponseDto> CancelBookingAsync(
    string actorUserId,
    string actorRole,
    int bookingId,
    CancelBookingRequestDto? dto = null,
    CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(actorUserId))
            throw new UnauthorizedAccessException("Invalid user identifier.");

        var bookings = await _unitOfWork.Repository<Booking>()
            .FindAsync(b => b.Id == bookingId);
        var booking = bookings.FirstOrDefault();

        if (booking is null)
            throw new KeyNotFoundException("Booking not found.");

        var isSuperAdmin = string.Equals(actorRole, nameof(UserRole.SuperAdmin), StringComparison.OrdinalIgnoreCase)
                        || string.Equals(actorRole, "SuperAdmin", StringComparison.OrdinalIgnoreCase);

        var isCustomerOwner = string.Equals(actorRole, nameof(UserRole.Customer), StringComparison.OrdinalIgnoreCase)
                           && booking.CustomerId == actorUserId;

        ServiceProviderProfile? providerProfile = null;
        var isProviderOwner = false;

        if (string.Equals(actorRole, nameof(UserRole.Provider), StringComparison.OrdinalIgnoreCase))
        {
            var providers = await _unitOfWork.Repository<ServiceProviderProfile>()
                .FindAsync(p => p.UserId == actorUserId);
            providerProfile = providers.FirstOrDefault();

            isProviderOwner = providerProfile is not null
                              && booking.ServiceProviderProfileId == providerProfile.Id;
        }

        if (!isSuperAdmin && !isCustomerOwner && !isProviderOwner)
            throw new UnauthorizedAccessException("You are not authorized to cancel this booking.");

        if (booking.Status == BookingStatus.Cancelled)
            throw new InvalidOperationException("Booking is already cancelled.");

        if (booking.Status == BookingStatus.Completed)
            throw new InvalidOperationException("Completed bookings cannot be cancelled.");

        providerProfile ??= await _unitOfWork.Repository<ServiceProviderProfile>()
            .GetByIdAsync(booking.ServiceProviderProfileId)
            ?? throw new KeyNotFoundException("Service provider profile not found.");

        var offering = await _offeringRepository.GetByIdAsync(booking.ServiceOfferingId)
            ?? throw new KeyNotFoundException("Associated service offering not found.");

        var customers = await _unitOfWork.Repository<AppUser>()
            .FindAsync(u => u.Id == booking.CustomerId);
        var customer = customers.FirstOrDefault()
            ?? throw new KeyNotFoundException("Customer not found.");

        var durationMinutes = await ResolveDurationMinutesAsync(
            offering,
            providerProfile.Id,
            booking.AppointmentDate.DayOfWeek,
            cancellationToken);

        booking.Status = BookingStatus.Cancelled;

        if (!string.IsNullOrWhiteSpace(dto?.Reason))
        {
            var trimmedReason = dto.Reason.Trim();
            booking.Notes = string.IsNullOrWhiteSpace(booking.Notes)
                ? $"Cancelled: {trimmedReason}"
                : $"{booking.Notes} | Cancelled: {trimmedReason}";
        }

        _unitOfWork.Repository<Booking>().Update(booking);
        await _unitOfWork.CompleteAsync();

        return MapToResponseDto(booking, customer, providerProfile, offering, durationMinutes);
    }

    ////////////////////////
    public async Task<BookingDashboardDto> GetCustomerDashboardAsync(
    string customerId,
    CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(customerId))
            throw new UnauthorizedAccessException("Invalid customer identifier.");

        var bookings = (await _unitOfWork.Repository<Booking>()
            .FindAsync(b => b.CustomerId == customerId)).ToList();

        return await BuildDashboardAsync(bookings, cancellationToken);
    }

    public async Task<BookingDashboardDto> GetProviderDashboardAsync(
        string providerUserId,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(providerUserId))
            throw new UnauthorizedAccessException("Invalid provider identifier.");

        var providers = await _unitOfWork.Repository<ServiceProviderProfile>()
            .FindAsync(p => p.UserId == providerUserId);
        var providerProfile = providers.FirstOrDefault()
            ?? throw new UnauthorizedAccessException("Provider profile not found.");

        var bookings = (await _unitOfWork.Repository<Booking>()
            .FindAsync(b => b.ServiceProviderProfileId == providerProfile.Id)).ToList();

        return await BuildDashboardAsync(bookings, cancellationToken);
    }

    public async Task<BookingDashboardDto> GetAdminDashboardAsync(
        CancellationToken cancellationToken = default)
    {
        var bookings = (await _unitOfWork.Repository<Booking>()
            .GetAllAsync()).ToList();

        return await BuildDashboardAsync(bookings, cancellationToken);
    }
    ///////////////////
    private async Task<BookingDashboardDto> BuildDashboardAsync(
    List<Booking> bookings,
    CancellationToken cancellationToken)
    {
        if (bookings.Count == 0)
            return new BookingDashboardDto();

        var offeringIds = bookings.Select(b => b.ServiceOfferingId).Distinct().ToList();
        var providerIds = bookings.Select(b => b.ServiceProviderProfileId).Distinct().ToList();
        var customerIds = bookings.Select(b => b.CustomerId).Distinct().ToList();

        var offerings = await _offeringRepository.GetByIdsAsync(offeringIds, cancellationToken);
        var offeringsById = offerings.ToDictionary(o => o.Id);

        var providers = await _unitOfWork.Repository<ServiceProviderProfile>()
            .FindAsync(p => providerIds.Contains(p.Id));
        var providersById = providers.ToDictionary(p => p.Id);

        var customers = await _unitOfWork.Repository<AppUser>()
            .FindAsync(u => customerIds.Contains(u.Id));
        var customersById = customers.ToDictionary(u => u.Id);

        var mapped = new List<(Booking Booking, BookingResponseDto Dto)>(bookings.Count);

        foreach (var booking in bookings)
        {
            offeringsById.TryGetValue(booking.ServiceOfferingId, out var offering);
            providersById.TryGetValue(booking.ServiceProviderProfileId, out var provider);
            customersById.TryGetValue(booking.CustomerId, out var customer);

            var duration = offering is not null && offering.DurationMinutes > 0
                ? offering.DurationMinutes
                : 30;

            var fallbackCustomer = customer ?? new AppUser { Id = booking.CustomerId };
            var fallbackProvider = provider ?? new ServiceProviderProfile
            {
                Id = booking.ServiceProviderProfileId,
                BusinessName = string.Empty
            };
            var fallbackOffering = offering ?? new ServiceOffering
            {
                Id = booking.ServiceOfferingId,
                Name = string.Empty,
                DurationMinutes = duration,
                Price = 0
            };

            var dto = MapToResponseDto(
                booking,
                fallbackCustomer,
                fallbackProvider,
                fallbackOffering,
                duration);

            mapped.Add((booking, dto));
        }

        var nowUtc = DateTime.UtcNow;

        var pending = mapped
            .Where(x => x.Booking.Status == BookingStatus.Pending)
            .OrderBy(x => x.Booking.AppointmentDate)
            .Select(x => x.Dto)
            .ToList();

        var upcoming = mapped
            .Where(x => x.Booking.Status == BookingStatus.Confirmed && x.Booking.AppointmentDate >= nowUtc)
            .OrderBy(x => x.Booking.AppointmentDate)
            .Select(x => x.Dto)
            .ToList();

        var previous = mapped
            .Where(x =>
                x.Booking.Status == BookingStatus.Completed ||
                x.Booking.Status == BookingStatus.Cancelled ||
                (x.Booking.Status == BookingStatus.Confirmed && x.Booking.AppointmentDate < nowUtc))
            .OrderByDescending(x => x.Booking.AppointmentDate)
            .Select(x => x.Dto)
            .ToList();

        return new BookingDashboardDto
        {
            PendingCount = pending.Count,
            UpcomingCount = upcoming.Count,
            PreviousCount = previous.Count,
            Pending = pending,
            Upcoming = upcoming,
            Previous = previous
        };
    }
}
