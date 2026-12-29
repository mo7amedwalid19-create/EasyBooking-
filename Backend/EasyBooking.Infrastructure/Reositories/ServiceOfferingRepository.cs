using EasyBooking.Core.Entities;
using EasyBooking.Core.Enums;
using EasyBooking.Infrastructure.Data;
using EasyBooking.Services.DTOs.Discovery;
using EasyBooking.Services.Interfaces.Repository;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace EasyBooking.Infrastructure.Reositories
{
    public class ServiceOfferingRepository : IServiceOfferingRepository
    {
        private readonly AppDbContext _context;

        public ServiceOfferingRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<ServiceOffering?> GetByIdAsync(Guid id)
        {
            return await _context.ServiceOfferings
                .Include(s => s.ServiceProvider)
                .FirstOrDefaultAsync(s => s.Id == id);
        }

        public async Task<IEnumerable<ServiceOffering>> GetByProviderIdAsync(Guid providerId, bool activeOnly = false)
        {
            var query = _context.ServiceOfferings
                .Where(s => s.ServiceProviderId == providerId);

            if (activeOnly)
                query = query.Where(s => s.IsActive);

            return await query
                .OrderByDescending(s => s.CreatedAt)
                .ToListAsync();
        }

        public async Task<IEnumerable<ServiceProviderProfile>> GetApprovedProvidersWithActiveServicesAsync()
        {
            return await _context.ServiceProviderProfiles
                .Where(p => p.Status == ProviderApprovalStatus.Approved)
                .Include(p => p.User)
                .Include(p => p.ServiceOfferings.Where(s => s.IsActive))
                .ToListAsync();
        }
        public async Task<(IReadOnlyList<ServiceOffering> Items, int TotalCount)> SearchActiveOfferingsAsync(
    ServiceSearchQueryDto query,
    CancellationToken cancellationToken = default)
        {
            var pageNumber = query.PageNumber < 1 ? 1 : query.PageNumber;
            var pageSize = query.PageSize < 1 ? 10 : Math.Min(query.PageSize, 100);

            var offeringsQuery = _context.ServiceOfferings
                .AsNoTracking()
                .Include(s => s.ServiceProvider)
                .Where(s => s.IsActive && s.ServiceProvider.Status == ProviderApprovalStatus.Approved);

            // 1. Name filter (Service Name or Provider BusinessName)
            if (!string.IsNullOrWhiteSpace(query.Name))
            {
                var name = query.Name.Trim().ToLower();
                offeringsQuery = offeringsQuery.Where(s =>
                    s.Name.ToLower().Contains(name) ||
                    s.ServiceProvider.BusinessName.ToLower().Contains(name));
            }

            // 2. Category / Specialty filter
            if (!string.IsNullOrWhiteSpace(query.Category))
            {
                var category = query.Category.Trim().ToLower();
                offeringsQuery = offeringsQuery.Where(s =>
                    s.ServiceProvider.Specialty.ToLower().Contains(category));
            }

            // 3. Exact Location / Region filter
            if (!string.IsNullOrWhiteSpace(query.Location))
            {
                var exactLocation = query.Location.Trim().ToLower();
                offeringsQuery = offeringsQuery.Where(s =>
                    s.ServiceProvider.Address != null &&
                    s.ServiceProvider.Address.Trim().ToLower() == exactLocation);
            }

            // 4. Price range filter
            if (query.MinPrice.HasValue)
                offeringsQuery = offeringsQuery.Where(s => s.Price >= query.MinPrice.Value);

            if (query.MaxPrice.HasValue)
                offeringsQuery = offeringsQuery.Where(s => s.Price <= query.MaxPrice.Value);

            var totalCount = await offeringsQuery.CountAsync(cancellationToken);

            var items = await offeringsQuery
                .OrderBy(s => s.Price)
                .ThenBy(s => s.Name)
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync(cancellationToken);

            return (items, totalCount);
        }
        public async Task<IReadOnlyList<ServiceOffering>> GetByIdsAsync(
    IEnumerable<Guid> ids,
    CancellationToken cancellationToken = default)
        {
            var idList = ids.Distinct().ToList();
            if (idList.Count == 0)
                return [];

            return await _context.ServiceOfferings
                .AsNoTracking()
                .Where(s => idList.Contains(s.Id))
                .ToListAsync(cancellationToken);
        }
        public async Task AddAsync(ServiceOffering serviceOffering)
        {
            await _context.ServiceOfferings.AddAsync(serviceOffering);
        }

        public void Update(ServiceOffering serviceOffering)
        {
            _context.ServiceOfferings.Update(serviceOffering);
        }
    }
}
