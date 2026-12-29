using EasyBooking.Services.DTOs.ServiceOfferings;
 
namespace EasyBooking.Services.Interfaces.Services
{
    public interface IServiceOfferingService
    {
        Task<ServiceOfferingResponseDto> CreateServiceAsync(Guid userId, CreateServiceOfferingDto dto);
        Task<ServiceOfferingResponseDto> UpdateServiceAsync(Guid userId, Guid serviceId, UpdateServiceOfferingDto dto);
        Task<IEnumerable<ServiceOfferingResponseDto>> GetMyServicesAsync(Guid userId);
        Task<IEnumerable<PublicProviderCatalogDto>> GetPublicCatalogAsync();
        Task<IEnumerable<ServiceOfferingResponseDto>> GetProviderActiveServicesAsync(Guid providerId);
    }
}
