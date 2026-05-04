using Microsoft.EntityFrameworkCore;
using FundManagementAPI.Models;
using System.Collections.Generic;
using BoiApi.Services;

namespace FundManagementAPI.Data
{
    public class FundManagementContext : DbContext
    {
        public FundManagementContext(DbContextOptions<FundManagementContext> options)
            : base(options)
        {
        }

        // Existing DbSets
        public DbSet<User> Users { get; set; }
        public DbSet<UserRole> UserRoles { get; set; }
        public DbSet<Role> Roles { get; set; }
        public DbSet<VO_Detail> VoDetails { get; set; }
        public DbSet<AadhaarAuthLog> AadhaarAuthLogs { get; set; }
        public DbSet<ApiLog> ApiLogs { get; set; }
        public DbSet<ClfDetail> ClfDetails { get; set; }
        public DbSet<ClfVoMapping> ClfVoMappings { get; set; }
        public DbSet<EmiPayment> EmiPayments { get; set; }
        public DbSet<Transaction> Transactions { get; set; }
        public DbSet<FundAllocation> FundAllocations { get; set; }
        public DbSet<FundCollection> FundCollections { get; set; }
        public DbSet<LoanRepaymentSchedule> LoanRepaymentSchedules { get; set; }
        public DbSet<ReportFile> ReportFiles { get; set; }
        public DbSet<SystemAuditLog> SystemAuditLogs { get; set; }
        public DbSet<UploadedFile> UploadedFiles { get; set; }
        public DbSet<ApprovalLog> ApprovalLogs { get; set; }
        public DbSet<ClfUserMapping> ClfUserMappings { get; set; }
        public DbSet<PasswordHistory> PasswordHistories { get; set; }
        public DbSet<TransactionReceiver> TransactionReceivers { get; set; }
        public DbSet<TransactionGrantType> TransactionGrantTypes { get; set; }
        public DbSet<BOIReceipt> BOIReceipts { get; set; }
        public DbSet<BOIReceiptApprovalLog> BOIReceiptApprovalLogs { get; set; }

        // ➕ NEW: IMPS P2A logs (required by credits aggregation)
        public DbSet<ImpsP2aLog> ImpsP2aLogs { get; set; }

        // ➕ NEW: Account Categories master
        public DbSet<AccountCategory> AccountCategories { get; set; }

        // States & Cities
        public DbSet<State> States { get; set; }
        public DbSet<City> Cities { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<ClfDetail>()
                .HasOne(c => c.City)
                .WithMany()
                .HasForeignKey(c => c.city_id)
                .IsRequired(false);

            modelBuilder.Entity<ClfDetail>()
                .HasOne(c => c.State)
                .WithMany()
                .HasForeignKey(c => c.state_id)
                .IsRequired(false);

            modelBuilder.Entity<State>()
                .HasMany(s => s.Cities)
                .WithOne(c => c.State)
                .HasForeignKey(c => c.state_id)
                .IsRequired();

            // ➕ NEW: Seed initial Account Categories
            var seedDate = new DateTime(2026, 5, 4, 15, 0, 0, DateTimeKind.Utc);
            modelBuilder.Entity<AccountCategory>().HasData(
                new AccountCategory { id = 1, name = "CLF", is_active = true, created_at = seedDate, updated_at = seedDate, is_deleted = false },
                new AccountCategory { id = 2, name = "CLF Default", is_active = true, created_at = seedDate, updated_at = seedDate, is_deleted = false }
            );

            base.OnModelCreating(modelBuilder);
        }
    }
}
