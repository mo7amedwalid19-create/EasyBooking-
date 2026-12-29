using EasyBooking.Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
 

namespace EasyBooking.Infrastructure.Configrations
{
    public class ServiceOfferingConfiguration : IEntityTypeConfiguration<ServiceOffering>
    {
        public void Configure(EntityTypeBuilder<ServiceOffering> builder)
        {
            builder.HasKey(s => s.Id);

            builder.Property(s => s.Name)
                .IsRequired()
                .HasMaxLength(150);

            builder.Property(s => s.Description)
                .HasMaxLength(1000);

            builder.Property(s => s.Price)
                .HasColumnType("decimal(18,2)");

            builder.Property(s => s.IsActive)
                .HasDefaultValue(true);

            builder.HasOne(s => s.ServiceProvider)
                .WithMany(p => p.ServiceOfferings)
                .HasForeignKey(s => s.ServiceProviderId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
