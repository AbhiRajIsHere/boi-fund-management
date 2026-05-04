using Microsoft.AspNetCore.Mvc;
using FundManagementAPI.Data;
using FundManagementAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace FundManagementAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class TransactionReceiverController : ControllerBase
    {
        private readonly FundManagementContext _context;

        public TransactionReceiverController(FundManagementContext context)
        {
            _context = context;
        }

        [HttpPost("receive")]
        public async Task<IActionResult> ReceiveTransaction([FromBody] TransactionReceiver trx)
        {
            trx.received_at = DateTime.UtcNow;
            _context.TransactionReceivers.Add(trx);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Transaction received successfully." });

        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<TransactionReceiver>>> GetTransactions()
        {
            return await _context.TransactionReceivers.ToListAsync();
        }
    }
}
