# .NET backend that keeps your API key safe (Episode 4)

ASP.NET minimal API using the [RealMarketAPI.Sdk](https://www.nuget.org/packages/RealMarketAPI.Sdk) NuGet package.
`GET /api/v1/price?symbolCode=XAUUSD` returns the same shape as RealMarketAPI's Latest Price endpoint, limited to an
allow list of symbols and cached for 5 seconds per symbol. CORS only allows the origins in `AllowedOrigins`.

```bash
dotnet user-secrets set "RealMarketApi:ApiKey" "your_key"
dotnet run            # http://localhost:5080
```

`frontend/` is the Episode 1 widget pointed at this backend with `data-api-base`, so no key reaches the browser.
Serve it with `npx serve frontend` (port 3000, which is the default allowed origin).
