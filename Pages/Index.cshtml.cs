using System.Net;
using System.Net.Http.Json;
using System.Net.Sockets;
using System.Net.WebSockets;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using CS2ServerMonitor.Web.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using Microsoft.Extensions.Caching.Memory;

namespace CS2ServerMonitor.Web.Pages;

public class IndexModel : PageModel
{
    private const string CurrentStatusUrl = "https://list.darkrp.cn:9000/ServerList/CurrentStatus";
    private const string FysGameMonitoringUrl = "https://api.gamemonitoring.net/servers?name=966082038&game=730&limit=30&offset=0";
    private const string UnlozeGameMonitoringUrl = "https://api.gamemonitoring.net/servers?name=unloze&game=240&limit=30&offset=0";
    private const string NideGameMonitoringUrl = "https://api.gamemonitoring.net/servers?name=nide&game=240&limit=30&offset=0";
    private const string ZedServersUrl = "https://s.zombieden.cn/api/open/servers";
    private const string UbWebSocketUrl = "wss://ws.moeub.cn/ws?files=0&appid=730";
    private const string FysGroupId = "966082038";
    private const string UnlozeServerIp = "51.195.188.106";
    private const string NideServerIp = "46.105.73.18";
    private const int UbZombieEscapeServerCount = 6;
    private static readonly TimeSpan SourceServerQueryTimeout = TimeSpan.FromSeconds(2);
    private static readonly SemaphoreSlim FysRefreshLock = new(1, 1);
    private static readonly SemaphoreSlim CssRefreshLock = new(1, 1);
    private static readonly SemaphoreSlim GflRefreshLock = new(1, 1);
    private static readonly SemaphoreSlim PseRefreshLock = new(1, 1);
    private static readonly SemaphoreSlim UbRefreshLock = new(1, 1);
    private static readonly SourceServerRecord GflServer =
        new() { Id = "1", Name = "GFL · 服务器 #1", Host = "74.91.124.21", Port = 27015, MaxPlayers = 64 };
    private static readonly SourceServerRecord PseServer =
        new() { Id = "1", Name = "PSE · 服务器 #1", Host = "103.62.49.55", Port = 27015, MaxPlayers = 64 };
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly IMemoryCache _cache;
    private readonly ILogger<IndexModel> _logger;

    public IndexModel(IHttpClientFactory httpClientFactory, IMemoryCache cache, ILogger<IndexModel> logger)
    {
        _httpClientFactory = httpClientFactory;
        _cache = cache;
        _logger = logger;
    }

    public async Task<IActionResult> OnGetZombieEscapeServersAsync(
        CancellationToken cancellationToken,
        bool forceRefresh = false)
    {
        Response.Headers.CacheControl = "no-store";

        try
        {
            if (forceRefresh)
            {
                _cache.Remove("exg-zombie-escape-status");
            }

            var servers = await _cache.GetOrCreateAsync("exg-zombie-escape-status", async entry =>
            {
                entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromSeconds(5);
                var client = _httpClientFactory.CreateClient();
                using var response = await client.GetAsync(CurrentStatusUrl, cancellationToken);
                response.EnsureSuccessStatusCode();

                var records = await response.Content.ReadFromJsonAsync<List<DarkRpServerRecord>>(cancellationToken);
                if (records is null)
                {
                    throw new JsonException("The server status response was empty.");
                }

                return records
                    .Where(record => record.Server?.DisplayNameCN?.Contains("僵尸逃跑", StringComparison.OrdinalIgnoreCase) == true)
                    .Where(record => IPAddress.TryParse(record.Server?.Ip, out _) &&
                                     record.Server!.Port is > 0 and <= 65535)
                    .Select(record =>
                    {
                        var status = record.Status;
                        var bots = Math.Max(0, status?.CurrentBots ?? 0);
                        var maxPlayers = Math.Max(0, (status?.MaxPlayers ?? 0) - bots);
                        var players = Math.Clamp((status?.CurrentPlayers ?? 0) - bots, 0, maxPlayers);
                        var map = status?.Map?.Trim() ?? "";

                        return new CommunityServerStatus
                        {
                            Community = "EXG",
                            Id = record.Server!.Id ?? "",
                            Name = record.Server.DisplayNameCN ?? "EXG 僵尸逃跑",
                            Ip = record.Server.Ip!,
                            Port = record.Server.Port,
                            Map = map,
                            MapDisplayName = status?.MapDisplayName?.Trim() ?? "",
                            MapDifficulty = status?.MapDifficulty?.Trim() ?? "",
                            MapWorkshopId = status?.MapWorkshopId ?? 0,
                            Players = players,
                            MaxPlayers = maxPlayers,
                            IsOnline = maxPlayers > 0 && !string.IsNullOrWhiteSpace(map)
                        };
                    })
                    .OrderByDescending(server => server.IsOnline)
                    .ThenByDescending(server => server.Players)
                    .ToArray();
            });

            return new JsonResult(new { updatedAt = DateTimeOffset.UtcNow, servers });
        }
        catch (HttpRequestException exception)
        {
            _logger.LogError(exception, "Failed to fetch EXG server status from {StatusUrl}.", CurrentStatusUrl);
            Response.StatusCode = StatusCodes.Status502BadGateway;
            return new JsonResult(new { error = "暂时无法连接 EXG 服务器状态接口。" });
        }
        catch (JsonException exception)
        {
            _logger.LogError(exception, "The EXG server status response could not be parsed.");
            Response.StatusCode = StatusCodes.Status502BadGateway;
            return new JsonResult(new { error = "EXG 服务器状态接口返回了无法识别的数据。" });
        }
    }

    public async Task<IActionResult> OnGetFysZombieEscapeServersAsync(
        CancellationToken cancellationToken,
        bool forceRefresh = false)
    {
        Response.Headers.CacheControl = "no-store";

        await FysRefreshLock.WaitAsync(cancellationToken);
        try
        {
            if (forceRefresh)
            {
                _cache.Remove("fys-zombie-escape-status");
            }

            var servers = await _cache.GetOrCreateAsync("fys-zombie-escape-status", async entry =>
            {
                entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromSeconds(5);
                return await QueryFysServerStatusesAsync(cancellationToken);
            });

            return new JsonResult(new { updatedAt = DateTimeOffset.UtcNow, servers });
        }
        finally
        {
            FysRefreshLock.Release();
        }
    }

    public async Task<IActionResult> OnGetCssZombieEscapeServersAsync(
        CancellationToken cancellationToken,
        bool forceRefresh = false)
    {
        Response.Headers.CacheControl = "no-store";

        await CssRefreshLock.WaitAsync(cancellationToken);
        try
        {
            if (forceRefresh)
            {
                _cache.Remove("css-zombie-escape-status");
            }

            var servers = await _cache.GetOrCreateAsync("css-zombie-escape-status", async entry =>
            {
                entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromSeconds(5);
                var results = await Task.WhenAll(
                    QueryGameMonitoringServerStatusesAsync(
                        UnlozeGameMonitoringUrl,
                        240,
                        "UNLOZE",
                        server => server.Ip == UnlozeServerIp && server.Port == 27015,
                        cancellationToken),
                    QueryGameMonitoringServerStatusesAsync(
                        NideGameMonitoringUrl,
                        240,
                        "NIDE",
                        server => server.Ip == NideServerIp && server.Port == 27015,
                        cancellationToken));

                return results
                    .SelectMany(result => result)
                    .OrderByDescending(server => server.IsOnline)
                    .ThenByDescending(server => server.Players)
                    .ToArray();
            });

            return new JsonResult(new { updatedAt = DateTimeOffset.UtcNow, servers });
        }
        finally
        {
            CssRefreshLock.Release();
        }
    }

    public async Task<IActionResult> OnGetGflServersAsync(
        CancellationToken cancellationToken,
        bool forceRefresh = false)
    {
        Response.Headers.CacheControl = "no-store";

        await GflRefreshLock.WaitAsync(cancellationToken);
        try
        {
            if (forceRefresh)
            {
                _cache.Remove("gfl-server-status");
            }

            var servers = await _cache.GetOrCreateAsync("gfl-server-status", async entry =>
            {
                entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromSeconds(5);
                return new[]
                {
                    await GetSourceServerStatusAsync("GFL", "GFL", GflServer, SourceServerQueryTimeout, cancellationToken)
                };
            });

            return new JsonResult(new { updatedAt = DateTimeOffset.UtcNow, servers });
        }
        finally
        {
            GflRefreshLock.Release();
        }
    }

    public async Task<IActionResult> OnGetPseServersAsync(
        CancellationToken cancellationToken,
        bool forceRefresh = false)
    {
        Response.Headers.CacheControl = "no-store";

        await PseRefreshLock.WaitAsync(cancellationToken);
        try
        {
            if (forceRefresh)
            {
                _cache.Remove("pse-server-status");
            }

            var servers = await _cache.GetOrCreateAsync("pse-server-status", async entry =>
            {
                entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromSeconds(5);
                return new[]
                {
                    await GetSourceServerStatusAsync("PSE", "PSE", PseServer, SourceServerQueryTimeout, cancellationToken)
                };
            });

            return new JsonResult(new { updatedAt = DateTimeOffset.UtcNow, servers });
        }
        finally
        {
            PseRefreshLock.Release();
        }
    }

    public async Task<IActionResult> OnGetUbZombieEscapeServersAsync(
        CancellationToken cancellationToken,
        bool forceRefresh = false)
    {
        Response.Headers.CacheControl = "no-store";

        await UbRefreshLock.WaitAsync(cancellationToken);
        try
        {
            if (forceRefresh)
            {
                _cache.Remove("ub-zombie-escape-status");
            }

            var servers = await _cache.GetOrCreateAsync("ub-zombie-escape-status", async entry =>
            {
                entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromSeconds(5);
                return await QueryUbServerStatusesAsync(cancellationToken);
            });

            return new JsonResult(new { updatedAt = DateTimeOffset.UtcNow, servers });
        }
        catch (WebSocketException exception)
        {
            _logger.LogError(exception, "Failed to fetch UB server status from {WebSocketUrl}.", UbWebSocketUrl);
            Response.StatusCode = StatusCodes.Status502BadGateway;
            return new JsonResult(new { error = "暂时无法连接 UB 服务器状态接口。" });
        }
        catch (TimeoutException exception)
        {
            _logger.LogError(exception, "Timed out while fetching UB server status from {WebSocketUrl}.", UbWebSocketUrl);
            Response.StatusCode = StatusCodes.Status502BadGateway;
            return new JsonResult(new { error = "UB 服务器状态接口暂时没有返回数据。" });
        }
        catch (JsonException exception)
        {
            _logger.LogError(exception, "The UB server status response could not be parsed.");
            Response.StatusCode = StatusCodes.Status502BadGateway;
            return new JsonResult(new { error = "UB 服务器状态接口返回了无法识别的数据。" });
        }
        finally
        {
            UbRefreshLock.Release();
        }
    }

    public async Task<IActionResult> OnGetZedZombieEscapeServersAsync(
        CancellationToken cancellationToken,
        bool forceRefresh = false)
    {
        Response.Headers.CacheControl = "no-store";

        try
        {
            if (forceRefresh)
            {
                _cache.Remove("zed-zombie-escape-status");
            }

            var servers = await _cache.GetOrCreateAsync("zed-zombie-escape-status", async entry =>
            {
                entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromSeconds(5);
                var client = _httpClientFactory.CreateClient();
                var result = await client.GetFromJsonAsync<ZedServerListResponse>(ZedServersUrl, cancellationToken);
                if (result is null || result.Code != 0 || result.Data is null)
                {
                    throw new JsonException("The ZED server preview response was empty or unsuccessful.");
                }

                var zombieEscapeGroup = result.Data.FirstOrDefault(group => group.Id == "cs2-zombie-escape");
                if (zombieEscapeGroup?.Servers is null)
                {
                    throw new JsonException("The ZED response did not contain the CS2 zombie escape server group.");
                }

                return zombieEscapeGroup.Servers
                    .Where(server => server.AppId == 730 &&
                                     TryParseIpAndPort(server.ConnectIp, out _, out _))
                    .Select(server =>
                    {
                        TryParseIpAndPort(server.ConnectIp, out var ip, out var port);
                        var maxPlayers = Math.Max(0, server.MaxPlayers);
                        var mapPreview = server.MapPreview;
                        var mapImageUrl = !string.IsNullOrWhiteSpace(mapPreview) &&
                                          Regex.IsMatch(mapPreview, @"^[A-Za-z0-9._-]+\.jpg$", RegexOptions.IgnoreCase)
                            ? $"https://s.zombieden.cn/map_preview_img/{Uri.EscapeDataString(mapPreview)}"
                            : "";

                        return new CommunityServerStatus
                        {
                            Community = "ZED",
                            Id = server.Id.ToString(),
                            Name = server.Title?.Trim() ?? $"ZED 僵尸逃跑 #{server.Id}",
                            Ip = ip,
                            Port = port,
                            Map = server.Map?.Trim() ?? "",
                            MapDisplayName = server.MapName?.Trim() ?? "",
                            MapDifficulty = server.Tags is { Count: > 0 }
                                ? string.Join("、", server.Tags.Where(tag => !string.IsNullOrWhiteSpace(tag)))
                                : "僵尸逃跑",
                            MapImageUrl = mapImageUrl,
                            Players = Math.Clamp(server.Players, 0, maxPlayers),
                            MaxPlayers = maxPlayers,
                            IsOnline = server.Ping >= 0 && maxPlayers > 0
                        };
                    })
                    .OrderByDescending(server => server.IsOnline)
                    .ThenByDescending(server => server.Players)
                    .ToArray();
            });

            return new JsonResult(new { updatedAt = DateTimeOffset.UtcNow, servers });
        }
        catch (HttpRequestException exception)
        {
            _logger.LogError(exception, "Failed to fetch ZED server status from {StatusUrl}.", ZedServersUrl);
            Response.StatusCode = StatusCodes.Status502BadGateway;
            return new JsonResult(new { error = "暂时无法连接 ZED 服务器状态接口。" });
        }
        catch (JsonException exception)
        {
            _logger.LogError(exception, "The ZED server status response could not be parsed.");
            Response.StatusCode = StatusCodes.Status502BadGateway;
            return new JsonResult(new { error = "ZED 服务器状态接口返回了无法识别的数据。" });
        }
    }

    private async Task<CommunityServerStatus[]> QueryUbServerStatusesAsync(CancellationToken cancellationToken)
    {
        var servers = new Dictionary<string, CommunityServerStatus>(StringComparer.Ordinal);
        using var socket = new ClientWebSocket();
        socket.Options.SetRequestHeader("Origin", "https://cs.moeub.cn");

        using var timeout = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
        timeout.CancelAfter(TimeSpan.FromSeconds(8));

        try
        {
            await socket.ConnectAsync(new Uri(UbWebSocketUrl), timeout.Token);

            var buffer = new byte[16 * 1024];
            using var message = new MemoryStream();

            while (socket.State == WebSocketState.Open)
            {
                message.SetLength(0);
                WebSocketReceiveResult result;
                do
                {
                    result = await socket.ReceiveAsync(new ArraySegment<byte>(buffer), timeout.Token);
                    if (result.MessageType == WebSocketMessageType.Close)
                    {
                        break;
                    }

                    if (message.Length + result.Count > 1_048_576)
                    {
                        throw new JsonException("A UB WebSocket message exceeded the 1 MiB limit.");
                    }

                    message.Write(buffer, 0, result.Count);
                }
                while (!result.EndOfMessage);

                if (result.MessageType == WebSocketMessageType.Close)
                {
                    break;
                }

                if (result.MessageType != WebSocketMessageType.Text)
                {
                    continue;
                }

                try
                {
                    using var document = JsonDocument.Parse(message.ToArray());
                    CollectUbServerStatuses(document.RootElement, servers);
                }
                catch (JsonException exception)
                {
                    _logger.LogWarning(exception, "Ignoring a malformed UB WebSocket message.");
                }

                if (servers.Count >= UbZombieEscapeServerCount)
                {
                    break;
                }
            }
        }
        catch (OperationCanceledException exception) when (!cancellationToken.IsCancellationRequested)
        {
            if (servers.Count == 0)
            {
                throw new TimeoutException("The UB WebSocket did not return server status data in time.", exception);
            }
        }

        if (servers.Count == 0)
        {
            throw new TimeoutException("The UB WebSocket closed without returning server status data.");
        }

        return servers.Values
            .OrderByDescending(server => server.IsOnline)
            .ThenByDescending(server => server.Players)
            .ToArray();
    }

    private static void CollectUbServerStatuses(
        JsonElement element,
        IDictionary<string, CommunityServerStatus> servers)
    {
        if (element.ValueKind == JsonValueKind.Array)
        {
            foreach (var item in element.EnumerateArray())
            {
                CollectUbServerStatuses(item, servers);
            }

            return;
        }

        if (element.ValueKind != JsonValueKind.Object)
        {
            return;
        }

        if (TryCreateUbServerStatus(element, out var server))
        {
            servers[server.Id] = server;
        }

        foreach (var property in element.EnumerateObject())
        {
            if (property.Value.ValueKind is JsonValueKind.Array or JsonValueKind.Object)
            {
                CollectUbServerStatuses(property.Value, servers);
            }
        }
    }

    private static bool TryCreateUbServerStatus(JsonElement element, out CommunityServerStatus server)
    {
        server = new CommunityServerStatus();

        if (!TryGetJsonProperty(element, "appid", out var appIdElement) ||
            !TryGetInt32(appIdElement, out var appId) ||
            appId != 730 ||
            !TryGetJsonProperty(element, "id", out var idElement) ||
            !TryGetJsonProperty(element, "host", out var hostElement) ||
            !TryGetJsonProperty(element, "port", out var portElement) ||
            !TryGetInt32(portElement, out var port) ||
            port is <= 0 or > 65535 ||
            !TryGetJsonProperty(element, "name", out var nameElement) ||
            nameElement.ValueKind != JsonValueKind.String ||
            !TryGetJsonProperty(element, "maxplayers", out var maxPlayersElement) ||
            !TryGetInt32(maxPlayersElement, out var maxPlayers) ||
            maxPlayers <= 0 ||
            !TryGetJsonProperty(element, "clients", out var clientsElement) ||
            clientsElement.ValueKind != JsonValueKind.Array)
        {
            return false;
        }

        var host = hostElement.ValueKind == JsonValueKind.String ? hostElement.GetString() : null;
        var name = nameElement.GetString();
        if (string.IsNullOrWhiteSpace(host) ||
            Uri.CheckHostName(host) == UriHostNameType.Unknown ||
            string.IsNullOrWhiteSpace(name) ||
            !name.Contains("CS2", StringComparison.OrdinalIgnoreCase) ||
            !name.Contains("僵尸逃跑", StringComparison.Ordinal))
        {
            return false;
        }

        var map = "";
        var mapDisplayName = "";
        if (TryGetJsonProperty(element, "map", out var mapElement))
        {
            if (mapElement.ValueKind == JsonValueKind.Object)
            {
                if (TryGetJsonProperty(mapElement, "name", out var mapNameElement) &&
                    mapNameElement.ValueKind == JsonValueKind.String)
                {
                    map = mapNameElement.GetString()?.Trim() ?? "";
                }

                if (TryGetJsonProperty(mapElement, "label", out var mapLabelElement) &&
                    mapLabelElement.ValueKind == JsonValueKind.String)
                {
                    mapDisplayName = mapLabelElement.GetString()?.Trim() ?? "";
                }
            }
            else if (mapElement.ValueKind == JsonValueKind.String)
            {
                map = mapElement.GetString()?.Trim() ?? "";
            }
        }

        var id = idElement.ToString();
        var players = Math.Clamp(clientsElement.GetArrayLength(), 0, maxPlayers);
        server = new CommunityServerStatus
        {
            Community = "UB",
            Id = id,
            Name = name,
            Ip = host,
            Port = port,
            Map = map,
            MapDisplayName = mapDisplayName,
            MapDifficulty = "僵尸逃跑",
            Players = players,
            MaxPlayers = maxPlayers,
            IsOnline = !string.IsNullOrWhiteSpace(map)
        };
        return true;
    }

    private static bool TryGetJsonProperty(JsonElement element, string propertyName, out JsonElement value)
    {
        if (element.ValueKind == JsonValueKind.Object)
        {
            foreach (var property in element.EnumerateObject())
            {
                if (property.Name.Equals(propertyName, StringComparison.OrdinalIgnoreCase))
                {
                    value = property.Value;
                    return true;
                }
            }
        }

        value = default;
        return false;
    }

    private static bool TryGetInt32(JsonElement element, out int value)
    {
        value = 0;
        if (element.ValueKind == JsonValueKind.Number)
        {
            return element.TryGetInt32(out value);
        }

        return element.ValueKind == JsonValueKind.String &&
            int.TryParse(element.GetString(), out value);
    }

    private static bool TryParseIpAndPort(string? address, out string ip, out int port)
    {
        ip = "";
        port = 0;
        if (string.IsNullOrWhiteSpace(address))
        {
            return false;
        }

        var separator = address.LastIndexOf(':');
        if (separator <= 0 ||
            separator == address.Length - 1 ||
            !IPAddress.TryParse(address[..separator].Trim('[', ']'), out var parsedIp) ||
            !int.TryParse(address[(separator + 1)..], out port) ||
            port is <= 0 or > 65535)
        {
            return false;
        }

        ip = parsedIp.ToString();
        return true;
    }

    private async Task<CommunityServerStatus[]> QueryFysServerStatusesAsync(CancellationToken cancellationToken)
    {
        return await QueryGameMonitoringServerStatusesAsync(
            FysGameMonitoringUrl,
            730,
            "FYS",
            server => server.Name?.Contains(FysGroupId, StringComparison.Ordinal) == true,
            cancellationToken);
    }

    private async Task<CommunityServerStatus[]> QueryGameMonitoringServerStatusesAsync(
        string url,
        int gameId,
        string community,
        Func<GameMonitoringServerRecord, bool> isTargetServer,
        CancellationToken cancellationToken)
    {
        var client = _httpClientFactory.CreateClient();
        var result = await client.GetFromJsonAsync<GameMonitoringServerSearchResponse>(
            url,
            cancellationToken);
        if (result?.Response?.Items is null)
        {
            throw new JsonException($"The {community} GameMonitoring API response did not contain a server list.");
        }

        var statuses = new List<CommunityServerStatus>();
        foreach (var server in result.Response.Items)
        {
            if (server.Game != gameId ||
                server.Id <= 0 ||
                string.IsNullOrWhiteSpace(server.Name) ||
                !isTargetServer(server) ||
                !IPAddress.TryParse(server.Ip, out var ip) ||
                server.Port is <= 0 or > 65535)
            {
                continue;
            }

            var map = server.Map?.Trim() ?? "";
            var maxPlayers = Math.Max(0, server.MaxPlayers);
            var players = Math.Clamp(server.NumPlayers - Math.Max(0, server.Bots), 0, maxPlayers);
            statuses.Add(new CommunityServerStatus
            {
                Community = community,
                Id = server.Id.ToString(System.Globalization.CultureInfo.InvariantCulture),
                Name = server.Name,
                Ip = ip.ToString(),
                Port = server.Port,
                Map = map,
                MapDisplayName = map,
                MapDifficulty = "僵尸逃跑",
                Players = players,
                MaxPlayers = maxPlayers,
                IsOnline = server.Status ?? false
            });
        }

        return statuses
            .OrderByDescending(server => server.IsOnline)
            .ThenByDescending(server => server.Players)
            .ToArray();
    }

    private async Task<CommunityServerStatus> GetSourceServerStatusAsync(
        string community,
        string mapDifficulty,
        SourceServerRecord server,
        TimeSpan queryTimeout,
        CancellationToken cancellationToken)
    {
        var host = server.Host;
        var fallback = new CommunityServerStatus
        {
            Community = community,
            Id = server.Id,
            Name = server.Name,
            Ip = host,
            Port = server.Port,
            MaxPlayers = Math.Max(0, server.MaxPlayers)
        };

        using var timeout = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
        timeout.CancelAfter(queryTimeout);

        try
        {
            using var udpClient = new UdpClient();
            udpClient.Connect(host, server.Port);

            var query = new byte[] { 0xff, 0xff, 0xff, 0xff, 0x54 }
                .Concat(Encoding.ASCII.GetBytes("Source Engine Query\0"))
                .ToArray();
            await udpClient.SendAsync(query, timeout.Token);
            var response = await udpClient.ReceiveAsync(timeout.Token);

            if (IsChallengeResponse(response.Buffer))
            {
                query = [.. query, .. response.Buffer.AsSpan(5, 4).ToArray()];
                await udpClient.SendAsync(query, timeout.Token);
                response = await udpClient.ReceiveAsync(timeout.Token);
            }

            if (!TryParseA2sInfo(response.Buffer, out var map, out var players, out var maxPlayers))
            {
                _logger.LogWarning("{Community} server {Host}:{Port} returned an invalid A2S_INFO response.", community, host, server.Port);
                return fallback;
            }

            return new CommunityServerStatus
            {
                Community = community,
                Id = server.Id,
                Name = server.Name,
                Ip = host,
                Port = server.Port,
                Map = map,
                MapDisplayName = map,
                MapDifficulty = mapDifficulty,
                Players = players,
                MaxPlayers = maxPlayers,
                IsOnline = !string.IsNullOrWhiteSpace(map)
            };
        }
        catch (OperationCanceledException) when (!cancellationToken.IsCancellationRequested)
        {
            _logger.LogDebug("{Community} server status query timed out for {Host}:{Port}.", community, host, server.Port);
            return fallback;
        }
        catch (SocketException exception)
        {
            _logger.LogDebug(exception, "{Community} server status query failed for {Host}:{Port}.", community, host, server.Port);
            return fallback;
        }
    }

    private static bool IsChallengeResponse(byte[] response) =>
        response.Length >= 9 &&
        response[0] == 0xff &&
        response[1] == 0xff &&
        response[2] == 0xff &&
        response[3] == 0xff &&
        response[4] == 0x41;

    private static bool TryParseA2sInfo(
        byte[] response,
        out string map,
        out int players,
        out int maxPlayers)
    {
        map = "";
        players = 0;
        maxPlayers = 0;
        if (response.Length < 6 ||
            response[0] != 0xff ||
            response[1] != 0xff ||
            response[2] != 0xff ||
            response[3] != 0xff ||
            response[4] != 0x49)
        {
            return false;
        }

        var offset = 6;
        if (!TryReadA2sString(response, ref offset, out _) ||
            !TryReadA2sString(response, ref offset, out map) ||
            !TryReadA2sString(response, ref offset, out _) ||
            !TryReadA2sString(response, ref offset, out _) ||
            response.Length < offset + 5)
        {
            return false;
        }

        offset += 2;
        players = response[offset++];
        maxPlayers = response[offset++];
        var bots = response[offset];
        players = Math.Clamp(players - bots, 0, maxPlayers);
        return true;
    }

    private static bool TryReadA2sString(byte[] response, ref int offset, out string value)
    {
        value = "";
        if (offset >= response.Length)
        {
            return false;
        }

        var end = Array.IndexOf(response, (byte)0, offset);
        if (end < 0)
        {
            return false;
        }

        value = Encoding.UTF8.GetString(response, offset, end - offset);
        offset = end + 1;
        return true;
    }

    public async Task<IActionResult> OnGetMapImagesAsync(string[]? maps, CancellationToken cancellationToken)
    {
        Response.Headers.CacheControl = "no-store";
        var mapNames = (maps ?? [])
            .Select(value => value.Trim())
            .Where(value => value.Length is > 0 and <= 128)
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .Take(32)
            .ToArray();

        var images = await Task.WhenAll(mapNames.Select(async mapName =>
            new KeyValuePair<string, string?>(mapName, await GetWorkshopImageAsync(mapName, cancellationToken))));

        return new JsonResult(new
        {
            images = images
                .Where(image => image.Value is not null)
                .ToDictionary(image => image.Key, image => image.Value, StringComparer.OrdinalIgnoreCase)
        });
    }

    private async Task<string?> GetWorkshopImageAsync(string mapName, CancellationToken cancellationToken)
    {
        return await _cache.GetOrCreateAsync($"steam-workshop-map-image-{mapName.ToLowerInvariant()}", async entry =>
        {
            entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromHours(6);
            var url = $"https://steamcommunity.com/workshop/browse/?appid=730&searchtext={Uri.EscapeDataString(mapName)}";
            var client = _httpClientFactory.CreateClient();

            try
            {
                var html = await client.GetStringAsync(url, cancellationToken);
                var normalizedMapName = NormalizeMapName(mapName);
                var results = Regex.Matches(
                        html,
                        @"<a\b[^>]*href=""https://steamcommunity\.com/sharedfiles/filedetails/\?id=\d+[^""]*""[^>]*>.*?</a>",
                        RegexOptions.IgnoreCase | RegexOptions.Singleline)
                    .Select(match => GetWorkshopResult(match.Value))
                    .Where(result => result is not null)
                    .Select(result => result!)
                    .ToArray();

                var imageUrl = results.FirstOrDefault(result => result.NormalizedTitle == normalizedMapName)?.ImageUrl
                    ?? results.FirstOrDefault(result => result.NormalizedTitle.Contains(normalizedMapName, StringComparison.Ordinal))?.ImageUrl;

                if (imageUrl is null)
                {
                    _logger.LogInformation("No Steam Workshop preview matched map name {MapName}.", mapName);
                    return null;
                }

                imageUrl = Regex.Replace(imageUrl, @"([?&])imw=\d+", "$1imw=640", RegexOptions.IgnoreCase);
                imageUrl = Regex.Replace(imageUrl, @"([?&])imh=\d+", "$1imh=360", RegexOptions.IgnoreCase);
                return imageUrl;
            }
            catch (HttpRequestException exception)
            {
                _logger.LogWarning(exception, "Failed to search Steam Workshop for map {MapName}.", mapName);
                return null;
            }
        });
    }

    private static WorkshopSearchResult? GetWorkshopResult(string anchorHtml)
    {
        var imageMatch = Regex.Match(anchorHtml, @"<img\b[^>]*>", RegexOptions.IgnoreCase | RegexOptions.Singleline);
        if (!imageMatch.Success)
        {
            return null;
        }

        var imageTag = imageMatch.Value;
        var sourceMatch = Regex.Match(imageTag, @"\bsrc\s*=\s*[""']([^""']+)[""']", RegexOptions.IgnoreCase);
        var titleMatch = Regex.Match(imageTag, @"\balt\s*=\s*[""']([^""']*)[""']", RegexOptions.IgnoreCase);
        if (!sourceMatch.Success || !titleMatch.Success)
        {
            return null;
        }

        var imageUrl = WebUtility.HtmlDecode(sourceMatch.Groups[1].Value);
        if (!Uri.TryCreate(imageUrl, UriKind.Absolute, out var uri) ||
            uri.Scheme != Uri.UriSchemeHttps ||
            uri.Host != "images.steamusercontent.com")
        {
            return null;
        }

        var title = WebUtility.HtmlDecode(titleMatch.Groups[1].Value);
        return new WorkshopSearchResult(imageUrl, NormalizeMapName(title));
    }

    private static string NormalizeMapName(string value) =>
        Regex.Replace(value, @"[^a-z0-9]", "", RegexOptions.IgnoreCase).ToLowerInvariant();

    private sealed record WorkshopSearchResult(string ImageUrl, string NormalizedTitle);
}
