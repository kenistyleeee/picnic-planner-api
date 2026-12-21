using Microsoft.AspNetCore.Mvc;
using PicnicPlanner.Api.Models;
using PicnicPlanner.Api.Services;

namespace PicnicPlanner.Api.Controllers;

[ApiController]
[Route("api/calculations")]
public class CalculationsController(CalculationService calculations) : ControllerBase
{
    [HttpPost]
    public ActionResult<CalculationResponse> Calculate([FromBody] CalculationRequest request) =>
        Ok(calculations.Calculate(request));
}
