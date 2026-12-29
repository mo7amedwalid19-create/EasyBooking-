using EasyBooking.Services.DTOs.Discovery;

namespace EasyBooking.Services.Interfaces.Services;

public interface IDiscoveryService
{
    Task<PagedResponseDto<ServiceSearchResultDto>> SearchServicesAsync(
        ServiceSearchQueryDto query,
        CancellationToken cancellationToken = default);
}
