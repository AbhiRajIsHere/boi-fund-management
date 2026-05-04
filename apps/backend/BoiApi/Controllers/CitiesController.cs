using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FundManagementAPI.Data;
using FundManagementAPI.Models;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;

namespace FundManagementAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class CitiesController : ControllerBase
    {
        private readonly FundManagementContext _context;

        public CitiesController(FundManagementContext context)
        {
            _context = context;
        }

        // GET: api/Cities
        [HttpGet]
        public async Task<ActionResult<IEnumerable<City>>> GetCities()
        {
            return await _context.Cities.OrderBy(c => c.city_name).ToListAsync();
        }

        // GET: api/Cities/byState/5
        [HttpGet("byState/{stateId}")]
        public async Task<ActionResult<IEnumerable<City>>> GetCitiesByState(int stateId)
        {
            return await _context.Cities
                                 .Where(c => c.state_id == stateId)
                                 .OrderBy(c => c.city_name)
                                 .ToListAsync();
        }

        // GET: api/Cities/5 - Not strictly needed if only fetching by state
        [HttpGet("{id}")]
        public async Task<ActionResult<City>> GetCity(int id)
        {
            var city = await _context.Cities.FindAsync(id);

            if (city == null)
            {
                return NotFound();
            }

            return city;
        }
    }
}