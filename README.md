# XuanRealm
A Launcher for CS2 Zombie Escape Server Information

## Discord sign-in (local development)

Discord OAuth sign-in is implemented in the ASP.NET Core backend. To enable it locally:

1. Create an application in the [Discord Developer Portal](https://discord.com/developers/applications), then copy its Application ID and create a Client Secret.
2. Add the exact callback URL for the launch profile you use under **OAuth2 > Redirects**:
   - HTTPS: `https://localhost:7204/signin-discord`
   - HTTP: `http://localhost:5091/signin-discord`
3. Store the credentials in .NET User Secrets from the repository directory (replace the example values):

   ```powershell
   dotnet user-secrets set "Authentication:Discord:ClientId" "YOUR_DISCORD_APPLICATION_ID"
   dotnet user-secrets set "Authentication:Discord:ClientSecret" "YOUR_DISCORD_CLIENT_SECRET"
   ```

4. Start the HTTPS launch profile:

   ```powershell
   dotnet run --launch-profile https
   ```

User Secrets are kept outside the repository. Do not put the Client Secret in `appsettings.json`, commit it, or share it. The Discord OAuth flow requests the `identify` scope.
