using System.Net.Http.Headers;
using System.Security.Claims;
using System.Text.Json;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authentication.OAuth;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddRazorPages();
builder.Services.AddHttpClient();
builder.Services.AddMemoryCache();
var discordClientId = builder.Configuration["Authentication:Discord:ClientId"];
var discordClientSecret = builder.Configuration["Authentication:Discord:ClientSecret"];
var discordLoginConfigured =
    !string.IsNullOrWhiteSpace(discordClientId) &&
    !string.IsNullOrWhiteSpace(discordClientSecret);

builder.Services
    .AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(options =>
    {
        options.Cookie.Name = "XuanRealm.Auth";
        options.Cookie.HttpOnly = true;
        options.Cookie.SameSite = SameSiteMode.Lax;
        options.Cookie.SecurePolicy = CookieSecurePolicy.SameAsRequest;
        options.ExpireTimeSpan = TimeSpan.FromDays(14);
        options.SlidingExpiration = true;
    });

if (discordLoginConfigured)
{
    builder.Services.AddAuthentication().AddOAuth("Discord", options =>
    {
        options.ClientId = discordClientId!;
        options.ClientSecret = discordClientSecret!;
        options.SignInScheme = CookieAuthenticationDefaults.AuthenticationScheme;
        options.CallbackPath = "/signin-discord";
        options.AuthorizationEndpoint = "https://discord.com/oauth2/authorize";
        options.TokenEndpoint = "https://discord.com/api/oauth2/token";
        options.UserInformationEndpoint = "https://discord.com/api/users/@me";
        options.Scope.Clear();
        options.Scope.Add("identify");
        options.ClaimActions.Clear();
        options.SaveTokens = false;
        options.Events = new OAuthEvents
        {
            OnCreatingTicket = async context =>
            {
                var request = new HttpRequestMessage(HttpMethod.Get, context.Options.UserInformationEndpoint);
                request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", context.AccessToken);
                using var response = await context.Backchannel.SendAsync(
                    request,
                    context.HttpContext.RequestAborted);
                response.EnsureSuccessStatusCode();

                using var user = JsonDocument.Parse(
                    await response.Content.ReadAsStringAsync(context.HttpContext.RequestAborted));
                var profile = user.RootElement;
                var userId = profile.GetProperty("id").GetString()
                    ?? throw new InvalidOperationException("Discord did not return a user ID.");
                var username = profile.TryGetProperty("global_name", out var globalName) &&
                               globalName.ValueKind == JsonValueKind.String &&
                               !string.IsNullOrWhiteSpace(globalName.GetString())
                    ? globalName.GetString()!
                    : profile.GetProperty("username").GetString()
                        ?? throw new InvalidOperationException("Discord did not return a username.");

                var identity = context.Identity
                    ?? throw new InvalidOperationException("Discord did not provide an identity.");
                identity.AddClaim(new Claim(ClaimTypes.NameIdentifier, userId));
                identity.AddClaim(new Claim(ClaimTypes.Name, username));
                identity.AddClaim(new Claim("auth_provider", "Discord"));

                if (profile.TryGetProperty("avatar", out var avatar) &&
                    avatar.ValueKind == JsonValueKind.String &&
                    !string.IsNullOrWhiteSpace(avatar.GetString()))
                {
                    var avatarUrl = $"https://cdn.discordapp.com/avatars/{Uri.EscapeDataString(userId)}/{Uri.EscapeDataString(avatar.GetString()!)}.png?size=128";
                    identity.AddClaim(new Claim("avatar_url", avatarUrl));
                }
            },
            OnTicketReceived = context =>
            {
                context.ReturnUri = "/auth/complete";
                return Task.CompletedTask;
            },
            OnRemoteFailure = context =>
            {
                context.Response.Redirect("/auth/complete?status=failed");
                context.HandleResponse();
                return Task.CompletedTask;
            }
        };
    });
}
builder.Services.AddAuthorization();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Error");
    // The default HSTS value is 30 days. You may want to change this for production scenarios, see https://aka.ms/aspnetcore-hsts.
    app.UseHsts();
}

app.UseHttpsRedirection();

app.UseRouting();

app.UseAuthentication();
app.UseAuthorization();

app.MapStaticAssets();
app.MapAuthenticationEndpoints(discordLoginConfigured);
app.MapRazorPages()
   .WithStaticAssets();

app.Run();
