namespace PicnicPlanner.Api.Models;

public record CalculationResponse(int Participants, IReadOnlyList<CalculatedItem> Items);
public record CalculatedItem(string Name, string Unit, decimal PerPerson, decimal Quantity);
