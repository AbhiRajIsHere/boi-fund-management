using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FundManagementAPI.Data;
using Microsoft.AspNetCore.Authorization;

namespace FundManagementAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Policy = "JwtOrStatic")]
    public class ClfVoCreditsController : ControllerBase
    {
        private readonly FundManagementContext _db;

        public ClfVoCreditsController(FundManagementContext db)
        {
            _db = db;
        }

        // GET: api/ClfVoCredits?pageNumber=1&pageSize=50&search=foo
        [HttpGet]
        public async Task<IActionResult> Get(
            [FromQuery] int pageNumber = 1,
            [FromQuery] int pageSize = 50,
            [FromQuery] string? search = null,
            [FromQuery] string? sortField = null,
            [FromQuery] string? sortOrder = null)
        {
            pageNumber = Math.Max(1, pageNumber);
            pageSize = Math.Clamp(pageSize, 1, 500);

            // Sanitize inline (EF will translate string.Replace to SQL REPLACE)
            var logs = _db.ImpsP2aLogs.AsNoTracking();

            // OPTIONAL: narrow to successful transactions. Adjust to your codes.
            logs = logs.Where(l => l.RespCode == "00" || l.RespCode == "000" || l.RespCode == "SUCCESS");

            // Build query with LEFT JOINs (DefaultIfEmpty)
            var baseQuery =
                from l in logs
                join clf in _db.ClfDetails.AsNoTracking()
                    on l.RemAccNum.Replace(" ", "").Replace("-", "").Replace("\t", "")
                       equals clf.bank_account_number.Replace(" ", "").Replace("-", "").Replace("\t", "")
                    into clfJoin
                from clf in clfJoin.DefaultIfEmpty()
                join vo in _db.VoDetails.AsNoTracking()
                    on l.BeneAccNum.Replace(" ", "").Replace("-", "").Replace("\t", "")
                       equals vo.bank_account_number.Replace(" ", "").Replace("-", "").Replace("\t", "")
                    into voJoin
                from vo in voJoin.DefaultIfEmpty()
                select new
                {
                    clfName = clf != null && !clf.is_deleted ? clf.clf_name : null,
                    voName = vo != null && !vo.is_deleted ? vo.vo_name : null,
                    amount = l.Amount,
                    created = l.CreatedAt
                };

            // Aggregate (sum per CLF/VO)
            var grouped =
                from x in baseQuery
                group x by new { x.clfName, x.voName } into g
                select new
                {
                    clfName = g.Key.clfName,
                    voName = g.Key.voName,
                    creditAmount = g.Sum(z => (decimal?)(z.amount ?? 0)) ?? 0
                };

            // Search (server-side)
            if (!string.IsNullOrWhiteSpace(search))
            {
                var q = search.Trim().ToLower();
                grouped = grouped.Where(r =>
                    (r.clfName ?? "").ToLower().Contains(q) ||
                    (r.voName ?? "").ToLower().Contains(q));
            }

            // Sorting
            if (!string.IsNullOrWhiteSpace(sortField))
            {
                var asc = string.Equals(sortOrder, "asc", StringComparison.OrdinalIgnoreCase);
                grouped = sortField switch
                {
                    "clf_name" or "clfName" => asc ? grouped.OrderBy(x => x.clfName) : grouped.OrderByDescending(x => x.clfName),
                    "vo_name" or "voName" => asc ? grouped.OrderBy(x => x.voName) : grouped.OrderByDescending(x => x.voName),
                    "credit_amount" or "creditAmount" => asc ? grouped.OrderBy(x => x.creditAmount) : grouped.OrderByDescending(x => x.creditAmount),
                    _ => grouped.OrderByDescending(x => x.creditAmount)
                };
            }
            else
            {
                // default sort
                grouped = grouped.OrderByDescending(x => x.creditAmount);
            }

            var totalCount = await grouped.CountAsync();
            var items = await grouped
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            // Shape to what the FE expects (works with your normalizer)
            var payload = new
            {
                items = items.Select(i => new
                {
                    clfName = i.clfName,
                    voName = i.voName,
                    creditAmount = i.creditAmount
                }),
                totalCount,
                pageNumber,
                pageSize
            };

            return Ok(payload);
        }
    }
}
