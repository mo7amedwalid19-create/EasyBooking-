using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace EasyBooking.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class editsofbooking_ofserviceoffering : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "ServiceOfferingId",
                table: "Bookings",
                type: "uniqueidentifier",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.CreateIndex(
                name: "IX_Bookings_ServiceOfferingId",
                table: "Bookings",
                column: "ServiceOfferingId");

            migrationBuilder.AddForeignKey(
                name: "FK_Bookings_ServiceOfferings_ServiceOfferingId",
                table: "Bookings",
                column: "ServiceOfferingId",
                principalTable: "ServiceOfferings",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Bookings_ServiceOfferings_ServiceOfferingId",
                table: "Bookings");

            migrationBuilder.DropIndex(
                name: "IX_Bookings_ServiceOfferingId",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "ServiceOfferingId",
                table: "Bookings");
        }
    }
}
