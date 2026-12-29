using EasyBooking.Core.Entities;
using EasyBooking.Services.DTOs.ServiceOfferings;
using EasyBooking.Services.Interfaces.Repository;
using EasyBooking.Services.Interfaces.Services;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace EasyBooking.Services.Services;

public class ServiceOfferingService : IServiceOfferingService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IServiceOfferingRepository _serviceOfferingRepository;

    public ServiceOfferingService(
        IUnitOfWork unitOfWork,
        IServiceOfferingRepository serviceOfferingRepository)
    {
        _unitOfWork = unitOfWork;
        _serviceOfferingRepository = serviceOfferingRepository;
    }

    private IGenericRepository<ServiceProviderProfile> ProviderRepo =>
        _unitOfWork.Repository<ServiceProviderProfile>();

    public async Task<ServiceOfferingResponseDto> CreateServiceAsync(Guid userId, CreateServiceOfferingDto dto)
    {
        // البحث عن بروفايل مقدم الخدمة عبر الـ Generic Repository
        var providers = await ProviderRepo.FindAsync(p => p.UserId == userId.ToString());
        var provider = providers.FirstOrDefault();

        if (provider == null)
            throw new KeyNotFoundException("Service provider profile not found.");

        if (provider.Status != Core.Enums.ProviderApprovalStatus.Approved)
            throw new UnauthorizedAccessException("Only approved service providers can create services.");

        var service = new ServiceOffering
        {
            Id = Guid.NewGuid(),
            ServiceProviderId = provider.Id,
            Name = dto.Name.Trim(),
            Description = dto.Description?.Trim(),
            DurationMinutes = dto.DurationMinutes,
            Price = dto.Price,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        await _serviceOfferingRepository.AddAsync(service);
        await _unitOfWork.CompleteAsync();

        return MapToDto(service);
    }

    public async Task<ServiceOfferingResponseDto> UpdateServiceAsync(Guid userId, Guid serviceId, UpdateServiceOfferingDto dto)
    {
        var providers = await ProviderRepo.FindAsync(p => p.UserId == userId.ToString());
        var provider = providers.FirstOrDefault();

        if (provider == null)
            throw new KeyNotFoundException("Service provider profile not found.");

        var service = await _serviceOfferingRepository.GetByIdAsync(serviceId);
        if (service == null)
            throw new KeyNotFoundException("Service offering not found.");

        if (service.ServiceProviderId != provider.Id)
            throw new UnauthorizedAccessException("You are not authorized to update this service.");

        service.Name = dto.Name.Trim();
        service.Description = dto.Description?.Trim();
        service.DurationMinutes = dto.DurationMinutes;
        service.Price = dto.Price;
        service.IsActive = dto.IsActive;
        service.UpdatedAt = DateTime.UtcNow;

        _serviceOfferingRepository.Update(service);
        await _unitOfWork.CompleteAsync();

        return MapToDto(service);
    }

    public async Task<IEnumerable<ServiceOfferingResponseDto>> GetMyServicesAsync(Guid userId)
    {
        var providers = await ProviderRepo.FindAsync(p => p.UserId == userId.ToString());
        var provider = providers.FirstOrDefault();

        if (provider == null)
            throw new KeyNotFoundException("Service provider profile not found.");

        var services = await _serviceOfferingRepository.GetByProviderIdAsync(provider.Id, activeOnly: false);
        return services.Select(MapToDto);
    }

    public async Task<IEnumerable<PublicProviderCatalogDto>> GetPublicCatalogAsync()
    {
        var providers = await _serviceOfferingRepository.GetApprovedProvidersWithActiveServicesAsync();

        return providers.Select(p => new PublicProviderCatalogDto
        {
            ProviderId = p.Id,
            FullName = p.User?.FullName ?? string.Empty,
            Bio = p.Bio,
            Specialization = p.Specialty,
            Services = p.ServiceOfferings
                .Where(s => s.IsActive)
                .OrderByDescending(s => s.CreatedAt)
                .Select(MapToDto)
                .ToList()
        });
    }

    public async Task<IEnumerable<ServiceOfferingResponseDto>> GetProviderActiveServicesAsync(Guid providerId)
    {
        // التحقق من وجود مقدم الخدمة وحالته عبر الـ Generic Repository
        var provider = await ProviderRepo.GetByIdAsync(providerId);
        if (provider == null || provider.Status != Core.Enums.ProviderApprovalStatus.Approved)
            throw new KeyNotFoundException("Approved service provider not found.");

        var services = await _serviceOfferingRepository.GetByProviderIdAsync(providerId, activeOnly: true);
        return services.Select(MapToDto);
    }

    private static ServiceOfferingResponseDto MapToDto(ServiceOffering s) => new()
    {
        Id = s.Id,
        ServiceProviderId = s.ServiceProviderId,
        Name = s.Name,
        Description = s.Description,
        DurationMinutes = s.DurationMinutes,
        Price = s.Price,
        IsActive = s.IsActive,
        CreatedAt = s.CreatedAt
    };
}