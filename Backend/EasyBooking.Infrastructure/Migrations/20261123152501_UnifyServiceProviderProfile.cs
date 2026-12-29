using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace EasyBooking.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class UnifyServiceProviderProfile : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Bookings_ProviderProfiles_ProviderProfileId",
                table: "Bookings");

            migrationBuilder.DropTable(
                name: "ProviderProfiles");

            migrationBuilder.DropIndex(
                name: "IX_Bookings_ProviderProfileId",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "ProviderProfileId",
                table: "Bookings");

            migrationBuilder.AddColumn<Guid>(
                name: "ServiceProviderProfileId",
                table: "Bookings",
                type: "uniqueidentifier",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.CreateIndex(
                name: "IX_Bookings_ServiceProviderProfileId",
                table: "Bookings",
                column: "ServiceProviderProfileId");

            migrationBuilder.AddForeignKey(
                name: "FK_Bookings_ServiceProviderProfiles_ServiceProviderProfileId",
                table: "Bookings",
                column: "ServiceProviderProfileId",
                principalTable: "ServiceProviderProfiles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Bookings_ServiceProviderProfiles_ServiceProviderProfileId",
                table: "Bookings");

            migrationBuilder.DropIndex(
                name: "IX_Bookings_ServiceProviderProfileId",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "ServiceProviderProfileId",
                table: "Bookings");

            migrationBuilder.AddColumn<int>(
                name: "ProviderProfileId",
                table: "Bookings",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.CreateTable(
                name: "ProviderProfiles",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    UserId = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    Bio = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: false),
                    Category = table.Column<int>(type: "int", nullable: false),
                    City = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    HourlyRate = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    IsApproved = table.Column<bool>(type: "bit", nullable: false),
                    Region = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Specialty = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProviderProfiles", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ProviderProfiles_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Bookings_ProviderProfileId",
                table: "Bookings",
                column: "ProviderProfileId");

            migrationBuilder.CreateIndex(
                name: "IX_ProviderProfiles_IsApproved_Category_City_Region",
                table: "ProviderProfiles",
                columns: new[] { "IsApproved", "Category", "City", "Region" });

            migrationBuilder.CreateIndex(
                name: "IX_ProviderProfiles_UserId",
                table: "ProviderProfiles",
                column: "UserId",
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_Bookings_ProviderProfiles_ProviderProfileId",
                table: "Bookings",
                column: "ProviderProfileId",
                principalTable: "ProviderProfiles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }
    }
}
