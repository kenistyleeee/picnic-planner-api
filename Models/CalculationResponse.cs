namespace PicnicPlanner.Api.Models;

/// <summary>Результат расчёта для компании.</summary>
/// <param name="Participants">Количество участников.</param>
/// <param name="Items">Рассчитанные позиции.</param>
public record CalculationResponse(int Participants, IReadOnlyList<CalculatedItem> Items);
/// <summary>Рассчитанная позиция продукта.</summary>
/// <param name="Name">Название продукта.</param>
/// <param name="Unit">Единица измерения.</param>
/// <param name="PerPerson">Норма на участника.</param>
/// <param name="Quantity">Количество на всю компанию.</param>
public record CalculatedItem(string Name, string Unit, decimal PerPerson, decimal Quantity);
