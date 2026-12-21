namespace PicnicPlanner.Api.Models;

/// <summary>Продукт из примерного каталога.</summary>
/// <param name="Id">Идентификатор продукта.</param>
/// <param name="Name">Название продукта.</param>
/// <param name="Unit">Единица измерения.</param>
/// <param name="PerPerson">Примерная норма на одного человека.</param>
public record Product(string Id, string Name, string Unit, decimal PerPerson);
