using PicnicPlanner.Api.Models;

namespace PicnicPlanner.Api.Services;

public class ProductCatalog
{
    private static readonly IReadOnlyList<Product> Products = Array.AsReadOnly(new[]
    {
        new Product("water", "Вода", "бутылка", 1m),
        new Product("sandwich", "Бутерброды", "шт.", 2m),
        new Product("apple", "Яблоки", "шт.", 1m),
        new Product("juice", "Сок", "упаковка", 1m),
        new Product("cookies", "Печенье", "шт.", 2m)
    });

    public IReadOnlyList<Product> GetProducts() => Products;
}
