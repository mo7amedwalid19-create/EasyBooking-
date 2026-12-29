using EasyBooking.Core.Enums;
using EasyBooking.Services.DTOs.Booking;
using EasyBooking.Services.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace EasyBooking.WebAPI.Controllers;

[ApiController]
[Route("api/bookings")]
[Authorize]
public class BookingsController : ControllerBase
{
    private readonly IBookingService _bookingService;

    public BookingsController(IBookingService bookingService)
    {
        _bookingService = bookingService;
    }

    // Customer submits a booking request for a specific service
    [HttpPost]
    [Authorize(Roles = nameof(UserRole.Customer))]
    [ProducesResponseType(typeof(BookingResponseDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> CreateBooking(
        [FromBody] CreateBookingRequestDto dto,
        CancellationToken cancellationToken)
    {
        try
        {
            var customerId = GetUserId();
            if (string.IsNullOrWhiteSpace(customerId))
                return Unauthorized(new { success = false, message = "Unauthorized." });

            var created = await _bookingService.CreateBookingAsync(customerId, dto, cancellationToken);
            return CreatedAtAction(nameof(CreateBooking), new { id = created.Id }, created);
        }
        catch (UnauthorizedAccessException ex)
        {
            return Unauthorized(new { success = false, message = ex.Message });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { success = false, message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { success = false, message = ex.Message });
        }
    }

    // Provider accepts or rejects a pending booking request
    [HttpPut("{id:int}/decision")]
    [Authorize(Roles = nameof(UserRole.Provider))]
    [ProducesResponseType(typeof(BookingResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> ReviewBooking(
        [FromRoute] int id,
        [FromBody] BookingDecisionDto dto,
        CancellationToken cancellationToken)
    {
        try
        {
            var providerUserId = GetUserId();
            if (string.IsNullOrWhiteSpace(providerUserId))
                return Unauthorized(new { success = false, message = "Unauthorized." });

            var updated = await _bookingService.ReviewBookingAsync(
                providerUserId, id, dto, cancellationToken);

            return Ok(updated);
        }
        catch (UnauthorizedAccessException ex)
        {
            return StatusCode(StatusCodes.Status403Forbidden, new { success = false, message = ex.Message });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { success = false, message = ex.Message });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { success = false, message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { success = false, message = ex.Message });
        }
    }
    [HttpPut("{id:int}/cancel")]
    [Authorize(Roles = $"{nameof(UserRole.Customer)},{nameof(UserRole.Provider)},{nameof(UserRole.SuperAdmin)}")]
    [ProducesResponseType(typeof(BookingResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> CancelBooking(
    [FromRoute] int id,
    [FromBody] CancelBookingRequestDto? dto,
    CancellationToken cancellationToken)
    {
        try
        {
            var userId = GetUserId();
            if (string.IsNullOrWhiteSpace(userId))
                return Unauthorized(new { success = false, message = "Unauthorized." });

            var role = GetUserRole();
            if (string.IsNullOrWhiteSpace(role))
                return StatusCode(StatusCodes.Status403Forbidden, new { success = false, message = "User role not found." });

            var updated = await _bookingService.CancelBookingAsync(
                userId, role, id, dto, cancellationToken);

            return Ok(updated);
        }
        catch (UnauthorizedAccessException ex)
        {
            return StatusCode(StatusCodes.Status403Forbidden, new { success = false, message = ex.Message });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { success = false, message = ex.Message });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { success = false, message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { success = false, message = ex.Message });
        }
    }

    private string? GetUserRole() =>
        User.FindFirstValue(ClaimTypes.Role)
        ?? User.FindFirstValue("role");
    private string? GetUserId() =>
        User.FindFirstValue(ClaimTypes.NameIdentifier)
        ?? User.FindFirstValue("sub");
}