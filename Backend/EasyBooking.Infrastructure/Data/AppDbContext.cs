using EasyBooking.Core.Entities;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Reflection;

namespace EasyBooking.Infrastructure.Data;

public class AppDbContext : IdentityDbContext<AppUser>
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    
    public DbSet<Booking> Bookings { get; set; }
  public  DbSet<ServiceProviderProfile> ServiceProviderProfiles {  get; set; }
    public DbSet<ServiceOffering> ServiceOfferings { get; set; }
    public DbSet<ProviderWorkingDay> ProviderWorkingDays => Set<ProviderWorkingDay>();
    public DbSet<ProviderWorkingHour> ProviderWorkingHours => Set<ProviderWorkingHour>();
    public DbSet<ServiceCustomDuration> ServiceCustomDurations => Set<ServiceCustomDuration>();
    public DbSet<ProviderBlockedDay> ProviderBlockedDays => Set<ProviderBlockedDay>();
    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        // Automatically applies all IEntityTypeConfiguration<T> classes in this assembly
        builder.ApplyConfigurationsFromAssembly(Assembly.GetExecutingAssembly());
    }
}