using Microsoft.AspNetCore.Mvc;
using PicnicPlanner.Api.Models;
using PicnicPlanner.Api.Services;

namespace PicnicPlanner.Api.Controllers;

[ApiController]
[Route("api/calculations")]
public class CalculationsController(CalculationService calculations) : ControllerBase
{
    /// <summary>Рассчитать количество продуктов для пикника.</summary>
    /// <remarks>Количество каждой позиции равно числу участников, умноженному на норму на человека. Результат не сохраняется на сервере.</remarks>
    /// <param name="request">Количество участников и выбранные продукты с нормами.</param>
    /// <returns>Количество каждой позиции для всей компании.</returns>
    /// <response code="200">Расчёт выполнен.</response>
    /// <response code="400">Данные запроса отсутствуют или не соответствуют правилам проверки.</response>
    [HttpPost]
    [ProducesResponseType(typeof(CalculationResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest, "application/problem+json")]
    public ActionResult<CalculationResponse> Calculate([FromBody] CalculationRequest request) =>
        Ok(calculations.Calculate(request));
}
