using Microsoft.Extensions.Caching.Memory;
using RealTimeMarketAPI.Sdk;
using RealTimeMarketAPI.Sdk.Extensions;

var builder = WebApplication.CreateBuilder(args);

// ApiKey (and optionally BaseUrl) come from the "RealMarketApi" config section, e.g. user secrets
builder.Services.AddRealMarketApiClient(options =>
    builder.Configuration.GetSection("RealMarketApi").Bind(options));
builder.Services.AddMemoryCache();
builder.Services.AddCors(cors => cors.AddDefaultPolicy(policy =>
    policy.WithOrigins(builder.Configuration["AllowedOrigins"]!.Split(','))));

var app = builder.Build();
app.UseCors();

string[] allowedSymbols = ["XAUUSD", "EURUSD", "BTCUSD"];

// Same shape as RealMarketAPI's /api/v1/price, so frontends can switch to it without changes.
// Every visitor hits this endpoint, but RealMarketAPI is called at most once per symbol every 5 seconds.
app.MapGet("/api/v1/price", async (string symbolCode, IRealMarketApiClient client, IMemoryCache cache) =>
{
    symbolCode = symbolCode.ToUpperInvariant();
    if (!allowedSymbols.Contains(symbolCode))
        return Results.BadRequest(new { error = $"Unsupported symbol {symbolCode}" });

    var price = await cache.GetOrCreateAsync($"price:{symbolCode}", entry =>
    {
        entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromSeconds(5);
        return client.Ticker.GetPriceAsync(symbolCode, "D1");
    });
    return Results.Ok(price);
});

app.Run();
