
# Stage 1: Build
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build

WORKDIR /src

COPY ["CS2ServerMonitor.Web.csproj", "./"]

RUN dotnet restore

COPY . .

RUN dotnet publish -c Release -o /app/publish

# Stage 2: Runtime
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final

WORKDIR /app

ENV ASPNETCORE_URLS=http://0.0.0.0:10000
ENV DataProtection__KeysPath=/app/data-protection-keys

EXPOSE 10000

COPY --from=build /app/publish .

RUN mkdir -p /app/data-protection-keys
VOLUME ["/app/data-protection-keys"]

ENTRYPOINT ["dotnet", "CS2ServerMonitor.Web.dll"]
