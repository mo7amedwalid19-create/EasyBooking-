using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace EasyBooking.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddAvailabilitySchema : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "ProviderBlockedDays",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ServiceProviderId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    BlockedDate = table.Column<DateOnly>(type: "date", nullable: false),
                    IsFullDay = table.Column<bool>(type: "bit", nullable: false),
                    StartTime = table.Column<TimeOnly>(type: "time", nullable: true),
                    EndTime = table.Column<TimeOnly>(type: "time", nullable: true),
                    Reason = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProviderBlockedDays", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ProviderBlockedDays_ServiceProviderProfiles_ServiceProviderId",
                        column: x => x.ServiceProviderId,
                        principalTable: "ServiceProviderProfiles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ProviderWorkingDays",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ServiceProviderId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    DayOfWeek = table.Column<int>(type: "int", nullable: false),
                    IsWorkingDay = table.Column<bool>(type: "bit", nullable: false),
                    StartTime = table.Column<TimeOnly>(type: "time", nullable: false),
                    EndTime = table.Column<TimeOnly>(type: "time", nullable: false),
                    DefaultSlotDurationMinutes = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProviderWorkingDays", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ProviderWorkingDays_ServiceProviderProfiles_ServiceProviderId",
                        column: x => x.ServiceProviderId,
                        principalTable: "ServiceProviderProfiles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ServiceCustomDurations",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ServiceOfferingId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ServiceProviderId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    DayOfWeek = table.Column<int>(type: "int", nullable: true),
                    DurationMinutes = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ServiceCustomDurations", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ServiceCustomDurations_ServiceOfferings_ServiceOfferingId",
                        column: x => x.ServiceOfferingId,
                        principalTable: "ServiceOfferings",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_ServiceCustomDurations_ServiceProviderProfiles_ServiceProviderId",
                        column: x => x.ServiceProviderId,
                        principalTable: "ServiceProviderProfiles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ProviderWorkingHours",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ProviderWorkingDayId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    StartTime = table.Column<TimeOnly>(type: "time", nullable: false),
                    EndTime = table.Column<TimeOnly>(type: "time", nullable: false),
                    IsActive = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProviderWorkingHours", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ProviderWorkingHours_ProviderWorkingDays_ProviderWorkingDayId",
                        column: x => x.ProviderWorkingDayId,
                        principalTable: "ProviderWorkingDays",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_ProviderBlockedDays_ServiceProviderId_BlockedDate",
                table: "ProviderBlockedDays",
                columns: new[] { "ServiceProviderId", "BlockedDate" });

            migrationBuilder.CreateIndex(
                name: "IX_ProviderWorkingDays_ServiceProviderId_DayOfWeek",
                table: "ProviderWorkingDays",
                columns: new[] { "ServiceProviderId", "DayOfWeek" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ProviderWorkingHours_ProviderWorkingDayId",
                table: "ProviderWorkingHours",
                column: "ProviderWorkingDayId");

            migrationBuilder.CreateIndex(
                name: "IX_ServiceCustomDurations_ServiceOfferingId_ServiceProviderId_DayOfWeek",
                table: "ServiceCustomDurations",
                columns: new[] { "ServiceOfferingId", "ServiceProviderId", "DayOfWeek" },
                unique: true,
                filter: "[DayOfWeek] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_ServiceCustomDurations_ServiceProviderId",
                table: "ServiceCustomDurations",
                column: "ServiceProviderId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ProviderBlockedDays");

            migrationBuilder.DropTable(
                name: "ProviderWorkingHours");

            migrationBuilder.DropTable(
                name: "ServiceCustomDurations");

            migrationBuilder.DropTable(
                name: "ProviderWorkingDays");
        }
    }
}
