using EasyBooking.Core.Enums;
using EasyBooking.Services.DTOs.Booking;
using EasyBooking.Services.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace EasyBooking.WebAPI.Controllers;

[ApiController]
[Route("api/dashboard")]
[Authorize]
public class DashboardController : ControllerBase
{
    private readonly IBookingService _bookingService;

    public DashboardController(IBookingService bookingService)
    {
        _bookingService = bookingService;
    }

    // Customer dashboard: pending, upcoming, and previous bookings
    [HttpGet("customer")]
    [Authorize(Roles = nameof(UserRole.Customer))]
    [ProducesResponseType(typeof(BookingDashboardDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> GetCustomerDashboard(CancellationToken cancellationToken)
    {
        try
        {
            var userId = GetUserId();
            if (string.IsNullOrWhiteSpace(userId))
                return Unauthorized(new { success = false, message = "Unauthorized." });

            var dashboard = await _bookingService.GetCustomerDashboardAsync(userId, cancellationToken);
            return Ok(dashboard);
        }
        catch (UnauthorizedAccessException ex)
        {
            return StatusCode(StatusCodes.Status403Forbidden, new { success = false, message = ex.Message });
        }
    }

    // Provider dashboard: pending, upcoming, and previous bookings for own profile
    [HttpGet("provider")]
    [Authorize(Roles = nameof(UserRole.Provider))]
    [ProducesResponseType(typeof(BookingDashboardDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> GetProviderDashboard(CancellationToken cancellationToken)
    {
        try
        {
            var userId = GetUserId();
            if (string.IsNullOrWhiteSpace(userId))
                return Unauthorized(new { success = false, message = "Unauthorized." });

            var dashboard = await _bookingService.GetProviderDashboardAsync(userId, cancellationToken);
            return Ok(dashboard);
        }
        catch (UnauthorizedAccessException ex)
        {
            return StatusCode(StatusCodes.Status403Forbidden, new { success = false, message = ex.Message });
        }
    }

    // Admin dashboard: system-wide pending, upcoming, and previous bookings
    [HttpGet("admin")]
    [Authorize(Roles = nameof(UserRole.SuperAdmin))]
    [ProducesResponseType(typeof(BookingDashboardDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> GetAdminDashboard(CancellationToken cancellationToken)
    {
        try
        {
            var dashboard = await _bookingService.GetAdminDashboardAsync(cancellationToken);
            return Ok(dashboard);
        }
        catch (UnauthorizedAccessException ex)
        {
            return StatusCode(StatusCodes.Status403Forbidden, new { success = false, message = ex.Message });
        }
    }

    private string? GetUserId() =>
        User.FindFirstValue(ClaimTypes.NameIdentifier)
        ?? User.FindFirstValue("sub");
}