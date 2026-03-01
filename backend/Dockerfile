# ── Stage 1 : Build ───────────────────────────────────────────────────────
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

COPY ["Kechmara.API.csproj", "./"]
RUN dotnet restore

COPY . .
RUN dotnet publish Kechmara.API.csproj -c Release -o /app/publish

# ── Stage 2 : Runtime ─────────────────────────────────────────────────────
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app

RUN addgroup --system --gid 1001 kechmara \
 && adduser  --system --uid 1001 --ingroup kechmara --no-create-home kechmara

COPY --from=build /app/publish .
RUN mkdir -p /app/logs && chown -R kechmara:kechmara /app

USER kechmara
EXPOSE 8080
ENV ASPNETCORE_URLS="http://+:8080"
ENV ASPNETCORE_ENVIRONMENT="Production"

HEALTHCHECK --interval=30s --timeout=10s --retries=3 \
  CMD curl -f http://localhost:8080/health || exit 1

ENTRYPOINT ["dotnet", "Kechmara.API.dll"]
