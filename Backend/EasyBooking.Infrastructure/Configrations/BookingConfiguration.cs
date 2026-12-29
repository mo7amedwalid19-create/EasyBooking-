using EasyBooking.Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace EasyBooking.Infrastructure.Data.Configurations;

public class BookingConfiguration : IEntityTypeConfiguration<Booking>
{
    public void Configure(EntityTypeBuilder<Booking> builder)
    {
        builder.Property(b => b.Notes)
            .HasMaxLength(500);

        // Restrict deletes to prevent SQL Server multiple cascade path errors
        builder.HasOne(b => b.Customer)
            .WithMany(u => u.CustomerBookings)
            .HasForeignKey(b => b.CustomerId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(b => b.ServiceProviderProfile)
         .WithMany(p => p.ProviderBookings)
         .HasForeignKey(b => b.ServiceProviderProfileId)
         .OnDelete(DeleteBehavior.Restrict); // Restrict لتجنب Multiple Cascade Paths في SQL Server
        builder.HasOne(b => b.ServiceOffering)
            .WithMany()
            .HasForeignKey(b => b.ServiceOfferingId)
            .OnDelete(DeleteBehavior.Restrict);

    }
}