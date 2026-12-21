using PicnicPlanner.Api.Models;

namespace PicnicPlanner.Api.Services;

public class CalculationService
{
    public CalculationResponse Calculate(CalculationRequest request)
    {
        var participants = request.Participants!.Value;
        var items = request.Items!.Select(item => new CalculatedItem(
            item!.Name!.Trim(), item.Unit!.Trim(), item.PerPerson!.Value,
            participants * item.PerPerson.Value)).ToArray();

        return new CalculationResponse(participants, items);
    }
}
