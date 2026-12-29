using EasyBooking.Services.DTOs.Availability;
using EasyBooking.Services.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace EasyBooking.WebAPI.Controllers
{
    [ApiController]
    [Route("api/providers/schedule")]
    [Authorize(Roles = "Provider")]
    public class ProviderBaseScheduleController : Controller

    {
        private readonly ProviderBaseScheduleService _scheduleService;

        public ProviderBaseScheduleController(ProviderBaseScheduleService scheduleService)
        {
            _scheduleService = scheduleService;
        }
        // GET: api/providers/schedule/working-days
        [HttpGet("working-days")]
        public async Task<ActionResult<IReadOnlyList<WorkingDayResponseDto>>> GetWorkingDays(
            CancellationToken cancellationToken)
        {
            var userId = GetUserId();
            if (string.IsNullOrWhiteSpace(userId))
                return Unauthorized();

            var result = await _scheduleService.GetWorkingDaysAsync(userId, cancellationToken);
            return Ok(result);
        }

        // PUT: api/providers/schedule/working-days/{dayOfWeek}
        [HttpPut("working-days/{dayOfWeek}")]
        public async Task<ActionResult<WorkingDayResponseDto>> UpsertWorkingDay(
            DayOfWeek dayOfWeek,
            [FromBody] SingleDayScheduleInputDto dto,
            CancellationToken cancellationToken)
        {
            var userId = GetUserId();
            if (string.IsNullOrWhiteSpace(userId))
                return Unauthorized();

            var result = await _scheduleService.UpsertWorkingDayAsync(
                userId, dayOfWeek, dto, cancellationToken);

            return Ok(result);
        }

        // PUT: api/providers/schedule/working-days
        [HttpPut("working-days")]
        public async Task<ActionResult<IReadOnlyList<WorkingDayResponseDto>>> UpsertWeeklySchedule(
            [FromBody] WeeklyScheduleInputDto dto,
            CancellationToken cancellationToken)
        {
            var userId = GetUserId();
            if (string.IsNullOrWhiteSpace(userId))
                return Unauthorized();

            var result = await _scheduleService.UpsertWeeklyScheduleAsync(
                userId, dto, cancellationToken);

            return Ok(result);
        }

        // ================= STEP 1B: Blocked Days =================

        // GET: api/providers/schedule/blocked-days
        [HttpGet("blocked-days")]
        public async Task<ActionResult<IReadOnlyList<BlockedDayResponseDto>>> GetBlockedDays(
            CancellationToken cancellationToken)
        {
            var userId = GetUserId();
            if (string.IsNullOrWhiteSpace(userId))
                return Unauthorized();

            var result = await _scheduleService.GetBlockedDaysAsync(userId );
            return Ok(result);
        }

        // POST: api/providers/schedule/blocked-days
        [HttpPost("blocked-days")]
        public async Task<ActionResult<BlockedDayResponseDto>> CreateBlockedDay(
            [FromBody]  BlockedDayInputDto dto,
            CancellationToken cancellationToken)
        {
            var userId = GetUserId();
            if (string.IsNullOrWhiteSpace(userId))
                return Unauthorized();

            var created = await _scheduleService.CreateBlockedDayAsync(userId, dto, cancellationToken);
            return CreatedAtAction(nameof(GetBlockedDays), new { }, created);
        }

        // DELETE: api/providers/schedule/blocked-days/{id}
        [HttpDelete("blocked-days/{id:guid}")]
        public async Task<IActionResult> DeleteBlockedDay(
            Guid id,
            CancellationToken cancellationToken)
        {
            var userId = GetUserId();
            if (string.IsNullOrWhiteSpace(userId))
                return Unauthorized();

            await _scheduleService.DeleteBlockedDayAsync(userId, id, cancellationToken);
            return NoContent();
        }

        // ================= STEP 3: Service Custom Durations =================

        // GET: api/providers/schedule/custom-durations
        [HttpGet("custom-durations")]
        public async Task<ActionResult<IReadOnlyList<ServiceCustomDurationResponseDto>>> GetCustomDurations(
            CancellationToken cancellationToken)
        {
            var userId = GetUserId();
            if (string.IsNullOrWhiteSpace(userId))
                return Unauthorized();

            var result = await _scheduleService.GetCustomDurationsAsync(userId, cancellationToken);
            return Ok(result);
        }

        // PUT: api/providers/schedule/custom-durations
        [HttpPut("custom-durations")]
        public async Task<ActionResult<ServiceCustomDurationResponseDto>> UpsertCustomDuration(
            [FromBody] UpsertCustomDurationInputDto dto,
            CancellationToken cancellationToken)
        {
            var userId = GetUserId();
            if (string.IsNullOrWhiteSpace(userId))
                return Unauthorized();

            var (item, isCreated) = await _scheduleService.UpsertCustomDurationAsync(
                userId, dto, cancellationToken);

            return isCreated
                ? StatusCode(StatusCodes.Status201Created, item)
                : Ok(item);
        }

        // DELETE: api/providers/schedule/custom-durations/{id}
        [HttpDelete("custom-durations/{id:guid}")]
        public async Task<IActionResult> DeleteCustomDuration(
            Guid id,
            CancellationToken cancellationToken)
        {
            var userId = GetUserId();
            if (string.IsNullOrWhiteSpace(userId))
                return Unauthorized();

            await _scheduleService.DeleteCustomDurationAsync(userId, id, cancellationToken);
            return NoContent();
        }

        private string? GetUserId() =>
            User.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? User.FindFirstValue("sub");
    }

}

