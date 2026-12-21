using System.ComponentModel.DataAnnotations;

namespace PicnicPlanner.Api.Models;

public class CalculationRequest : IValidatableObject
{
    [Required(ErrorMessage = "Укажите количество участников.")]
    [Range(1, 1000, ErrorMessage = "Количество участников должно быть от 1 до 1000.")]
    public int? Participants { get; set; }

    [Required(ErrorMessage = "Укажите список продуктов.")]
    [MinLength(1, ErrorMessage = "Выберите хотя бы один продукт.")]
    [MaxLength(100, ErrorMessage = "Можно указать не более 100 продуктов.")]
    public List<CalculationItem?>? Items { get; set; }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (Items is not null && Items.Any(item => item is null))
            yield return new ValidationResult("Позиция списка не может быть пустой.", [nameof(Items)]);
    }
}

public class CalculationItem
{
    [Required(ErrorMessage = "Укажите название продукта.")]
    [StringLength(100, ErrorMessage = "Название продукта не должно превышать 100 символов.")]
    public string? Name { get; set; }

    [Required(ErrorMessage = "Укажите единицу измерения.")]
    [StringLength(30, ErrorMessage = "Единица измерения не должна превышать 30 символов.")]
    public string? Unit { get; set; }

    [Required(ErrorMessage = "Укажите норму на участника.")]
    [Range(typeof(decimal), "0", "10000", ErrorMessage = "Норма должна быть от 0 до 10000.")]
    public decimal? PerPerson { get; set; }
}
