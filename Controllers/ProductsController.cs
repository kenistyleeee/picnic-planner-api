using Microsoft.AspNetCore.Mvc;
using PicnicPlanner.Api.Models;
using PicnicPlanner.Api.Services;

namespace PicnicPlanner.Api.Controllers;

[ApiController]
[Route("api/products")]
public class ProductsController(ProductCatalog catalog) : ControllerBase
{
    /// <summary>Получить каталог продуктов и примерные нормы на одного участника.</summary>
    /// <returns>Список доступных продуктов.</returns>
    /// <response code="200">Каталог продуктов получен.</response>
    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<Product>), StatusCodes.Status200OK)]
    public ActionResult<IReadOnlyList<Product>> Get() => Ok(catalog.GetProducts());
}
