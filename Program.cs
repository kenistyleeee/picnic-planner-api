using Microsoft.OpenApi;
using PicnicPlanner.Api.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "Пикник-планер API",
        Version = "v1",
        Description = "Каталог продуктов и расчёт количества для пикника. Нормы являются условными."
    });
    options.IncludeXmlComments(Path.Combine(AppContext.BaseDirectory, "PicnicPlanner.Api.xml"));
});
builder.Services.AddSingleton<ProductCatalog>();
builder.Services.AddSingleton<CalculationService>();
builder.Services.AddCors(options => options.AddPolicy("PublicFrontend", policy =>
    policy.AllowAnyOrigin().AllowAnyHeader().WithMethods("GET", "POST")));

var app = builder.Build();
app.UseDefaultFiles();
app.UseStaticFiles();
app.UseCors("PublicFrontend");
app.UseSwagger();
app.UseSwaggerUI(options => options.SwaggerEndpoint("v1/swagger.json", "Пикник-планер API v1"));
app.MapControllers();
app.Run();
