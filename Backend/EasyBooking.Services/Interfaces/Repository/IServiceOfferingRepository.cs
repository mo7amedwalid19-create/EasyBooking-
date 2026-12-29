using EasyBooking.Core.Entities;
using EasyBooking.Services.DTOs.Discovery;
using Microsoft.Extensions.DependencyInjection;
 

namespace EasyBooking.Services.Interfaces.Repository
{
    public interface IServiceOfferingRepository
    {
        Task<ServiceOffering?> GetByIdAsync(Guid id);
        Task<IEnumerable<ServiceOffering>> GetByProviderIdAsync(Guid providerId, bool activeOnly = false);
        Task<IEnumerable<ServiceProviderProfile>> GetApprovedProvidersWithActiveServicesAsync();
        Task<(IReadOnlyList<ServiceOffering> Items, int TotalCount)> SearchActiveOfferingsAsync(
        ServiceSearchQueryDto query,
        CancellationToken cancellationToken = default);
        Task<IReadOnlyList<ServiceOffering>> GetByIdsAsync(
        IEnumerable<Guid> ids,
        CancellationToken cancellationToken = default);
        Task AddAsync(ServiceOffering serviceOffering);
        void Update(ServiceOffering serviceOffering);
    }
}
