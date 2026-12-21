using Microsoft.AspNetCore.Mvc;
using PicnicPlanner.Api.Models;
using PicnicPlanner.Api.Services;

namespace PicnicPlanner.Api.Controllers;

[ApiController]
[Route("api/products")]
public class ProductsController(ProductCatalog catalog) : ControllerBase
{
    [HttpGet]
    public ActionResult<IReadOnlyList<Product>> Get() => Ok(catalog.GetProducts());
}
