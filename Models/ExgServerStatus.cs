using System.Text.Json.Serialization;

namespace CS2ServerMonitor.Web.Models;

public sealed class CommunityServerStatus
{
    public string Community { get; init; } = "";
    public string Id { get; init; } = "";
    public string Name { get; init; } = "";
    public string Ip { get; init; } = "";
    public int Port { get; init; }
    public string Map { get; init; } = "";
    public string MapDisplayName { get; init; } = "";
    public string MapDifficulty { get; init; } = "";
    public string MapImageUrl { get; init; } = "";
    public long MapWorkshopId { get; init; }
    public int Players { get; init; }
    public int MaxPlayers { get; init; }
    public bool IsOnline { get; init; }
}

public sealed class DarkRpServerRecord
{
    [JsonPropertyName("Server")]
    public DarkRpServer? Server { get; init; }

    [JsonPropertyName("Status")]
    public DarkRpStatus? Status { get; init; }
}

public sealed class DarkRpServer
{
    [JsonPropertyName("Id")]
    public string? Id { get; init; }

    [JsonPropertyName("Ip")]
    public string? Ip { get; init; }

    [JsonPropertyName("Port")]
    public int Port { get; init; }

    [JsonPropertyName("DisplayNameCN")]
    public string? DisplayNameCN { get; init; }
}

public sealed class DarkRpStatus
{
    [JsonPropertyName("Map")]
    public string? Map { get; init; }

    [JsonPropertyName("MapDisplayName")]
    public string? MapDisplayName { get; init; }

    [JsonPropertyName("MapDifficulty")]
    public string? MapDifficulty { get; init; }

    [JsonPropertyName("MapWorkshopId")]
    public long MapWorkshopId { get; init; }

    [JsonPropertyName("MaxPlayers")]
    public int MaxPlayers { get; init; }

    [JsonPropertyName("CurrentPlayers")]
    public int CurrentPlayers { get; init; }

    [JsonPropertyName("CurrentBots")]
    public int CurrentBots { get; init; }
}

public sealed class SourceServerRecord
{
    public string Id { get; init; } = "";
    public string Name { get; init; } = "";
    public string Host { get; init; } = "";
    public int Port { get; init; }
    public int MaxPlayers { get; init; }
}

public sealed class GameMonitoringServerSearchResponse
{
    [JsonPropertyName("response")]
    public GameMonitoringServerSearchData? Response { get; init; }
}

public sealed class GameMonitoringServerSearchData
{
    [JsonPropertyName("items")]
    public List<GameMonitoringServerRecord>? Items { get; init; }
}

public sealed class GameMonitoringServerRecord
{
    [JsonPropertyName("id")]
    public long Id { get; init; }

    [JsonPropertyName("game")]
    public int Game { get; init; }

    [JsonPropertyName("name")]
    public string? Name { get; init; }

    [JsonPropertyName("ip")]
    public string? Ip { get; init; }

    [JsonPropertyName("port")]
    public int Port { get; init; }

    [JsonPropertyName("map")]
    public string? Map { get; init; }

    [JsonPropertyName("numplayers")]
    public int NumPlayers { get; init; }

    [JsonPropertyName("maxplayers")]
    public int MaxPlayers { get; init; }

    [JsonPropertyName("bots")]
    public int Bots { get; init; }

    [JsonPropertyName("status")]
    public bool? Status { get; init; }
}

public sealed class ZedServerListResponse
{
    [JsonPropertyName("code")]
    public int Code { get; init; }

    [JsonPropertyName("data")]
    public List<ZedServerGroup>? Data { get; init; }
}

public sealed class ZedServerGroup
{
    [JsonPropertyName("id")]
    public string Id { get; init; } = "";

    [JsonPropertyName("servers")]
    public List<ZedServerPreview>? Servers { get; init; }
}

public sealed class ZedServerPreview
{
    [JsonPropertyName("id")]
    public int Id { get; init; }

    [JsonPropertyName("ip")]
    public string? Ip { get; init; }

    [JsonPropertyName("connectIp")]
    public string? ConnectIp { get; init; }

    [JsonPropertyName("appId")]
    public int AppId { get; init; }

    [JsonPropertyName("title")]
    public string? Title { get; init; }

    [JsonPropertyName("map")]
    public string? Map { get; init; }

    [JsonPropertyName("players")]
    public int Players { get; init; }

    [JsonPropertyName("maxPlayers")]
    public int MaxPlayers { get; init; }

    [JsonPropertyName("ping")]
    public int Ping { get; init; } = -1;

    [JsonPropertyName("tags")]
    public List<string>? Tags { get; init; }

    [JsonPropertyName("mapName")]
    public string? MapName { get; init; }

    [JsonPropertyName("mapPreview")]
    public string? MapPreview { get; init; }
}
