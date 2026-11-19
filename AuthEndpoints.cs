using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Xml;
using System.Xml.Linq;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.WebUtilities;

public static partial class AuthEndpoints
{
    private const string SteamStateCookie = "XuanRealm.SteamState";
    private const string SteamOpenIdEndpoint = "https://steamcommunity.com/openid/login";
    private static readonly Regex SteamIdPattern = new("^[0-9]{15,20}$", RegexOptions.Compiled);

    public static void MapAuthenticationEndpoints(this WebApplication app, bool discordLoginConfigured)
    {
        app.MapGet("/auth/providers", () => Results.Json(new
        {
            steam = true,
            discord = discordLoginConfigured
        }));

        app.MapGet("/auth/me", (HttpContext context) =>
        {
            if (context.User.Identity?.IsAuthenticated != true)
            {
                return Results.Unauthorized();
            }

            return Results.Json(new
            {
                id = context.User.FindFirstValue(ClaimTypes.NameIdentifier),
                name = context.User.Identity.Name,
                provider = context.User.FindFirstValue("auth_provider"),
                avatarUrl = context.User.FindFirstValue("avatar_url")
            });
        });

        app.MapGet("/auth/steam", (HttpContext context) =>
        {
            var state = WebEncoders.Base64UrlEncode(RandomNumberGenerator.GetBytes(32));
            var origin = GetOrigin(context.Request);
            var returnTo = $"{origin}{context.Request.PathBase}/auth/steam/callback?state={Uri.EscapeDataString(state)}";

            context.Response.Cookies.Append(SteamStateCookie, state, new CookieOptions
            {
                HttpOnly = true,
                Secure = context.Request.IsHttps,
                SameSite = SameSiteMode.Lax,
                Path = $"{context.Request.PathBase}/auth/steam/callback",
                MaxAge = TimeSpan.FromMinutes(10)
            });

            var parameters = new Dictionary<string, string?>
            {
                ["openid.ns"] = "http://specs.openid.net/auth/2.0",
                ["openid.mode"] = "checkid_setup",
                ["openid.return_to"] = returnTo,
                ["openid.realm"] = $"{origin}{context.Request.PathBase}/",
                ["openid.identity"] = "http://specs.openid.net/auth/2.0/identifier_select",
                ["openid.claimed_id"] = "http://specs.openid.net/auth/2.0/identifier_select"
            };

            return Results.Redirect(QueryHelpers.AddQueryString(SteamOpenIdEndpoint, parameters));
        });

        app.MapGet("/auth/discord", async (HttpContext context) =>
        {
            if (!discordLoginConfigured)
            {
                context.Response.Redirect("https://discord.com/login");
                return;
            }

            await context.ChallengeAsync("Discord", new AuthenticationProperties
            {
                RedirectUri = "/auth/complete",
                IsPersistent = true
            });
        });

        app.MapGet("/auth/steam/callback", HandleSteamCallbackAsync);

        app.MapPost("/auth/logout", async (HttpContext context) =>
        {
            await context.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
            return Results.NoContent();
        });

        app.MapGet("/auth/complete", (HttpContext context) =>
        {
            var succeeded = context.User.Identity?.IsAuthenticated == true &&
                            context.Request.Query["status"] != "failed";
            var title = succeeded ? "登录成功" : "登录未完成";
            var message = succeeded
                ? "认证完成，请返回 XuanRealm。"
                : "登录未能完成，请返回网页重试。";
            var closeScript = succeeded
                ? "<script>window.setTimeout(() => window.close(), 500);</script>"
                : string.Empty;
            var html = $"""
                <!doctype html>
                <html lang="zh-CN">
                <head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{title} - XuanRealm</title></head>
                <body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#111414;color:#e5e9e2;font:16px system-ui,sans-serif">
                    <main style="max-width:420px;padding:32px;text-align:center">
                        <h1>{title}</h1>
                        <p>{message}</p>
                        <a href="/" style="color:#cde59a">返回 XuanRealm</a>
                    </main>
                    {closeScript}
                </body>
                </html>
                """;
            context.Response.Headers.CacheControl = "no-store";
            return Results.Content(html, "text/html; charset=utf-8");
        });
    }

    private static async Task<IResult> HandleSteamCallbackAsync(
        HttpContext context,
        IHttpClientFactory httpClientFactory,
        ILoggerFactory loggerFactory)
    {
        var logger = loggerFactory.CreateLogger("SteamAuthentication");
        var stateCookie = context.Request.Cookies[SteamStateCookie];
        context.Response.Cookies.Delete(SteamStateCookie, new CookieOptions
        {
            Path = $"{context.Request.PathBase}/auth/steam/callback",
            Secure = context.Request.IsHttps,
            SameSite = SameSiteMode.Lax
        });

        var returnedState = context.Request.Query["state"].ToString();
        if (string.IsNullOrEmpty(stateCookie) ||
            string.IsNullOrEmpty(returnedState) ||
            !CryptographicOperations.FixedTimeEquals(
                Encoding.UTF8.GetBytes(stateCookie),
                Encoding.UTF8.GetBytes(returnedState)))
        {
            logger.LogWarning("Rejected Steam sign-in because its state did not match.");
            return Results.Redirect("/auth/complete?status=failed");
        }

        var request = context.Request;
        var origin = GetOrigin(request);
        var expectedReturnTo = $"{origin}{request.PathBase}/auth/steam/callback?state={Uri.EscapeDataString(returnedState)}";
        if (request.Query["openid.mode"] != "id_res" ||
            request.Query["openid.ns"] != "http://specs.openid.net/auth/2.0" ||
            request.Query["openid.return_to"] != expectedReturnTo ||
            request.Query["openid.op_endpoint"] != SteamOpenIdEndpoint)
        {
            logger.LogWarning("Rejected an invalid Steam OpenID response.");
            return Results.Redirect("/auth/complete?status=failed");
        }

        var signedFields = request.Query["openid.signed"].ToString().Split(',');
        if (!signedFields.Contains("claimed_id", StringComparer.Ordinal) ||
            !signedFields.Contains("return_to", StringComparer.Ordinal) ||
            !signedFields.Contains("op_endpoint", StringComparer.Ordinal) ||
            !signedFields.Contains("response_nonce", StringComparer.Ordinal))
        {
            logger.LogWarning("Rejected a Steam OpenID response missing signed fields.");
            return Results.Redirect("/auth/complete?status=failed");
        }

        var claimedId = request.Query["openid.claimed_id"].ToString();
        if (!Uri.TryCreate(claimedId, UriKind.Absolute, out var claimedUri) ||
            claimedUri.Scheme != Uri.UriSchemeHttps ||
            claimedUri.Host != "steamcommunity.com" ||
            !claimedUri.AbsolutePath.StartsWith("/openid/id/", StringComparison.Ordinal))
        {
            logger.LogWarning("Rejected a Steam OpenID response with an invalid claimed ID.");
            return Results.Redirect("/auth/complete?status=failed");
        }

        var steamId = claimedUri.AbsolutePath["/openid/id/".Length..].TrimEnd('/');
        if (!SteamIdPattern.IsMatch(steamId) || request.Query["openid.identity"] != claimedId)
        {
            logger.LogWarning("Rejected a Steam OpenID response with an invalid Steam ID.");
            return Results.Redirect("/auth/complete?status=failed");
        }

        var verificationFields = request.Query
            .Where(pair => pair.Key.StartsWith("openid.", StringComparison.Ordinal))
            .SelectMany(pair => pair.Value.Select(value =>
                new KeyValuePair<string, string>(pair.Key, value ?? string.Empty)))
            .Where(pair => pair.Key != "openid.mode")
            .Append(new KeyValuePair<string, string>("openid.mode", "check_authentication"));

        try
        {
            using var response = await httpClientFactory.CreateClient().PostAsync(
                SteamOpenIdEndpoint,
                new FormUrlEncodedContent(verificationFields),
                request.HttpContext.RequestAborted);
            response.EnsureSuccessStatusCode();
            var verification = await response.Content.ReadAsStringAsync(request.HttpContext.RequestAborted);
            if (!verification.Split(['\r', '\n'], StringSplitOptions.RemoveEmptyEntries)
                .Contains("is_valid:true", StringComparer.Ordinal))
            {
                logger.LogWarning("Steam rejected OpenID assertion verification.");
                return Results.Redirect("/auth/complete?status=failed");
            }
        }
        catch (HttpRequestException exception)
        {
            logger.LogError(exception, "Unable to verify the Steam OpenID assertion.");
            return Results.Redirect("/auth/complete?status=failed");
        }

        var (steamName, avatarUrl) = await GetSteamProfileAsync(
            httpClientFactory.CreateClient(),
            steamId,
            request.HttpContext.RequestAborted,
            logger);
        var claims = new List<Claim>
        {
            new Claim(ClaimTypes.NameIdentifier, steamId),
            new Claim(ClaimTypes.Name, steamName),
            new Claim("auth_provider", "Steam")
        };
        if (avatarUrl is not null)
        {
            claims.Add(new Claim("avatar_url", avatarUrl));
        }

        var identity = new ClaimsIdentity(claims, CookieAuthenticationDefaults.AuthenticationScheme);
        await context.SignInAsync(
            CookieAuthenticationDefaults.AuthenticationScheme,
            new ClaimsPrincipal(identity),
            new AuthenticationProperties { IsPersistent = true });

        return Results.Redirect("/auth/complete");
    }

    private static async Task<(string Name, string? AvatarUrl)> GetSteamProfileAsync(
        HttpClient httpClient,
        string steamId,
        CancellationToken requestAborted,
        ILogger logger)
    {
        using var timeout = new CancellationTokenSource(TimeSpan.FromSeconds(5));
        using var cancellationTokenSource = CancellationTokenSource.CreateLinkedTokenSource(
            requestAborted,
            timeout.Token);

        try
        {
            using var request = new HttpRequestMessage(
                HttpMethod.Get,
                $"https://steamcommunity.com/profiles/{steamId}?xml=1");
            request.Headers.UserAgent.ParseAdd("XuanRealm/1.0");
            request.Headers.Accept.ParseAdd("application/xml");

            using var response = await httpClient.SendAsync(
                request,
                HttpCompletionOption.ResponseHeadersRead,
                cancellationTokenSource.Token);
            response.EnsureSuccessStatusCode();

            var xml = await response.Content.ReadAsStringAsync(cancellationTokenSource.Token);
            var profile = XDocument.Parse(xml);
            var name = profile.Root?.Element("steamID")?.Value.Trim();
            if (string.IsNullOrWhiteSpace(name))
            {
                logger.LogWarning("Steam profile {SteamId} did not include a display name.", steamId);
                name = $"Steam {steamId}";
            }

            var avatarValue = profile.Root?.Element("avatarFull")?.Value.Trim();
            var avatarUrl = Uri.TryCreate(avatarValue, UriKind.Absolute, out var avatarUri) &&
                            avatarUri.Scheme == Uri.UriSchemeHttps &&
                            avatarUri.Host.EndsWith(".steamstatic.com", StringComparison.OrdinalIgnoreCase)
                ? avatarUri.AbsoluteUri
                : null;

            return (name, avatarUrl);
        }
        catch (HttpRequestException exception)
        {
            logger.LogWarning(exception, "Unable to load Steam profile {SteamId}.", steamId);
        }
        catch (XmlException exception)
        {
            logger.LogWarning(exception, "Steam returned an invalid profile for {SteamId}.", steamId);
        }
        catch (OperationCanceledException) when (!requestAborted.IsCancellationRequested)
        {
            logger.LogWarning("Timed out while loading Steam profile {SteamId}.", steamId);
        }

        return ($"Steam {steamId}", null);
    }

    private static string GetOrigin(HttpRequest request) =>
        $"{request.Scheme}://{request.Host}";
}
