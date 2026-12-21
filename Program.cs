using PicnicPlanner.Api.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddSingleton<ProductCatalog>();
builder.Services.AddSingleton<CalculationService>();
builder.Services.AddCors(options => options.AddPolicy("PublicFrontend", policy =>
    policy.AllowAnyOrigin().AllowAnyHeader().WithMethods("GET", "POST")));

var app = builder.Build();
app.UseCors("PublicFrontend");
app.MapControllers();
app.Run();
