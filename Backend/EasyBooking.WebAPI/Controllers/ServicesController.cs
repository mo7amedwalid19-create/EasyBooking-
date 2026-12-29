using EasyBooking.Services.DTOs.Availability;
using EasyBooking.Services.DTOs.Discovery;
using EasyBooking.Services.DTOs.ServiceOfferings;
using EasyBooking.Services.Interfaces.Services;
using EasyBooking.Services.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace EasyBooking.WebAPI.Controllers;

[ApiController]
[Route("api/services")]
public class ServicesController : ControllerBase
{
    private readonly IServiceOfferingService _serviceOfferingService;
    private readonly IDiscoveryService _discoveryService;
    private readonly IAvailabilityService _availabilityService;

    public ServicesController(IServiceOfferingService serviceOfferingService, IDiscoveryService discoveryService, IAvailabilityService availabilityService)
    {
        _serviceOfferingService = serviceOfferingService;
        _discoveryService = discoveryService;
        _availabilityService = availabilityService;

    }

    private Guid GetCurrentUserId()
    {
        var rawId = User.FindFirstValue(ClaimTypes.NameIdentifier)
                    ?? User.FindFirstValue("sub");

        if (!Guid.TryParse(rawId, out var userId))
            throw new UnauthorizedAccessException("Invalid or missing user identifier in token.");

        return userId;
    }

    // 1. إنشاء خدمة جديدة
    [HttpPost]
    [Authorize(Roles = "Provider")]
    public async Task<IActionResult> CreateService([FromBody] CreateServiceOfferingDto dto)
    {
        var userId = GetCurrentUserId();
        var result = await _serviceOfferingService.CreateServiceAsync(userId, dto);
        return CreatedAtAction(nameof(GetMyServices), new { id = result.Id }, result);
    }
 
    // 2. تعديل خدمة
    [HttpPut("{serviceId:guid}")]
    [Authorize(Roles = "Provider")]
    public async Task<IActionResult> UpdateService(Guid serviceId, [FromBody] UpdateServiceOfferingDto dto)
    {
        var userId = GetCurrentUserId();
        var result = await _serviceOfferingService.UpdateServiceAsync(userId, serviceId, dto);
        return Ok(result);
    }

    // 3. عرض خدماتي
    [HttpGet("my-services")]
    [Authorize(Roles = "Provider")]
    public async Task<IActionResult> GetMyServices()
    {
        var userId = GetCurrentUserId();
        var result = await _serviceOfferingService.GetMyServicesAsync(userId);
        return Ok(result);
    }

    // 4. الكتالوج العام
    [HttpGet("catalog")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPublicCatalog()
    {
        var result = await _serviceOfferingService.GetPublicCatalogAsync();
        return Ok(result);
    }

    // 5. الخدمات الفعالة لمقدم خدمة محدد
    [HttpGet("provider/{providerId:guid}/active")]
    [AllowAnonymous]
    public async Task<IActionResult> GetProviderActiveServices(Guid providerId)
    {
        var result = await _serviceOfferingService.GetProviderActiveServicesAsync(providerId);
        return Ok(result);
    }
    [HttpGet("search")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(PagedResponseDto<ServiceSearchResultDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Search(
        [FromQuery] ServiceSearchQueryDto query,
        CancellationToken cancellationToken)
    {
        try
        {
            var result = await _discoveryService.SearchServicesAsync(query, cancellationToken);
            return Ok(result);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
    [HttpGet("{serviceId:guid}/availability")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(DailyAvailabilityDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetAvailability(
    Guid serviceId,
    [FromQuery] DateOnly? date,
    [FromQuery] DateOnly? startDate,
    [FromQuery] DateOnly? endDate,
    CancellationToken cancellationToken)
    {
        try
        {
            if (startDate.HasValue || endDate.HasValue)
            {
                var rangeStart = startDate ?? date ?? DateOnly.FromDateTime(DateTime.UtcNow);
                var rangeEnd = endDate ?? rangeStart;
                var range = await _availabilityService.GetAvailabilityRangeAsync(
                    serviceId, rangeStart, rangeEnd, cancellationToken);
                return Ok(range);
            }

            var targetDate = date ?? DateOnly.FromDateTime(DateTime.UtcNow);
            var daily = await _availabilityService.GetDailyAvailabilityAsync(
                serviceId, targetDate, cancellationToken);
            return Ok(daily);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}

