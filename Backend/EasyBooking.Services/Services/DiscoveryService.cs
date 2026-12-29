using EasyBooking.Services.DTOs.Discovery;
using EasyBooking.Services.Interfaces.Repository;
using EasyBooking.Services.Interfaces.Services;

namespace EasyBooking.Services.Services;

public class DiscoveryService : IDiscoveryService
{
    private readonly IServiceOfferingRepository _serviceOfferingRepository;

    public DiscoveryService(IServiceOfferingRepository serviceOfferingRepository)
    {
        _serviceOfferingRepository = serviceOfferingRepository;
    }

    public async Task<PagedResponseDto<ServiceSearchResultDto>> SearchServicesAsync(
        ServiceSearchQueryDto query,
        CancellationToken cancellationToken = default)
    {
        if (query.MinPrice.HasValue && query.MaxPrice.HasValue && query.MinPrice > query.MaxPrice)
            throw new ArgumentException("MinPrice cannot be greater than MaxPrice.");

        var pageNumber = query.PageNumber < 1 ? 1 : query.PageNumber;
        var pageSize = query.PageSize < 1 ? 10 : Math.Min(query.PageSize, 100);

        var (offerings, totalCount) = await _serviceOfferingRepository
            .SearchActiveOfferingsAsync(query, cancellationToken);

        var items = offerings.Select(s => new ServiceSearchResultDto
        {
            ServiceId = s.Id,
            Name = s.Name,
            Description = s.Description,
            DurationMinutes = s.DurationMinutes,
            Price = s.Price,
            Provider = new ServiceProviderSummaryDto
            {
                ProviderId = s.ServiceProvider.Id,
                BusinessName = s.ServiceProvider.BusinessName,
                Specialty = s.ServiceProvider.Specialty,
                Address = s.ServiceProvider.Address
            }
        }).ToList();

        return new PagedResponseDto<ServiceSearchResultDto>
        {
            Items = items,
            TotalCount = totalCount,
            PageNumber = pageNumber,
            PageSize = pageSize
        };

    }
}