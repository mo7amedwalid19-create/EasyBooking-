using EasyBooking.Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace EasyBooking.Infrastructure.Data.Configurations;

public class ProviderWorkingDayConfiguration : IEntityTypeConfiguration<ProviderWorkingDay>
{
    public void Configure(EntityTypeBuilder<ProviderWorkingDay> builder)
    {
        builder.ToTable("ProviderWorkingDays");
        builder.HasKey(w => w.Id);

        builder.Property(w => w.DayOfWeek).HasConversion<int>();
        builder.Property(w => w.StartTime).HasColumnType("time");
        builder.Property(w => w.EndTime).HasColumnType("time");
        builder.Property(w => w.DefaultSlotDurationMinutes).IsRequired();

        builder.HasIndex(w => new { w.ServiceProviderId, w.DayOfWeek })
            .IsUnique();

        builder.HasOne(w => w.ServiceProvider)
            .WithMany()
            .HasForeignKey(w => w.ServiceProviderId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public class ProviderWorkingHourConfiguration : IEntityTypeConfiguration<ProviderWorkingHour>
{
    public void Configure(EntityTypeBuilder<ProviderWorkingHour> builder)
    {
        builder.ToTable("ProviderWorkingHours");
        builder.HasKey(h => h.Id);

        builder.Property(h => h.StartTime).HasColumnType("time");
        builder.Property(h => h.EndTime).HasColumnType("time");

        builder.HasOne(h => h.ProviderWorkingDay)
            .WithMany(w => w.WorkingHours)
            .HasForeignKey(h => h.ProviderWorkingDayId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public class ServiceCustomDurationConfiguration : IEntityTypeConfiguration<ServiceCustomDuration>
{
    public void Configure(EntityTypeBuilder<ServiceCustomDuration> builder)
    {
        builder.ToTable("ServiceCustomDurations");
        builder.HasKey(d => d.Id);

        builder.Property(d => d.DayOfWeek).HasConversion<int?>();
        builder.Property(d => d.DurationMinutes).IsRequired();

        builder.HasIndex(d => new { d.ServiceOfferingId, d.ServiceProviderId, d.DayOfWeek })
            .IsUnique();

        builder.HasOne(d => d.ServiceOffering)
            .WithMany()
            .HasForeignKey(d => d.ServiceOfferingId)
            .OnDelete(DeleteBehavior.NoAction);

        builder.HasOne(d => d.ServiceProvider)
            .WithMany()
            .HasForeignKey(d => d.ServiceProviderId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public class ProviderBlockedDayConfiguration : IEntityTypeConfiguration<ProviderBlockedDay>
{
    public void Configure(EntityTypeBuilder<ProviderBlockedDay> builder)
    {
        builder.ToTable("ProviderBlockedDays");
        builder.HasKey(b => b.Id);

        builder.Property(b => b.BlockedDate).HasColumnType("date");
        builder.Property(b => b.StartTime).HasColumnType("time");
        builder.Property(b => b.EndTime).HasColumnType("time");
        builder.Property(b => b.Reason).HasMaxLength(200);

        builder.HasIndex(b => new { b.ServiceProviderId, b.BlockedDate });

        builder.HasOne(b => b.ServiceProvider)
            .WithMany()
            .HasForeignKey(b => b.ServiceProviderId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}