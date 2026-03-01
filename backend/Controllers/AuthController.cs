using Kechmara.API.DTOs.Auth;
using Kechmara.API.Helpers;
using Kechmara.API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Kechmara.API.Controllers;

[ApiController]
[Route("api/auth")]
[Produces("application/json")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _auth;
    public AuthController(IAuthService auth) => _auth = auth;

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequest req, CancellationToken ct)
    {
        var result = await _auth.RegisterAsync(req, ct);
        return Ok(ApiResponse<AuthResponse>.Ok(result, "Account created successfully."));
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest req, CancellationToken ct)
    {
        var result = await _auth.LoginAsync(req, ct);
        return Ok(ApiResponse<AuthResponse>.Ok(result, "Login successful."));
    }

    [HttpPost("refresh")]
    public async Task<IActionResult> Refresh([FromBody] RefreshTokenRequest req, CancellationToken ct)
    {
        var result = await _auth.RefreshTokenAsync(req.RefreshToken, ct);
        return Ok(ApiResponse<AuthResponse>.Ok(result));
    }

    [HttpPost("logout")]
    [Authorize]
    public async Task<IActionResult> Logout(CancellationToken ct)
    {
        await _auth.LogoutAsync(GetUserId(), ct);
        return Ok(ApiResponse.Ok("Logged out successfully."));
    }

    [HttpGet("me")]
    [Authorize]
    public IActionResult Me()
    {
        var user = new UserDto(
            GetUserId(),
            User.FindFirst(ClaimTypes.GivenName)?.Value ?? "",
            User.FindFirst(ClaimTypes.Surname)?.Value ?? "",
            User.FindFirst(ClaimTypes.Email)?.Value ?? "",
            null,
            User.FindFirst(ClaimTypes.Role)?.Value ?? "Customer",
            true, DateTime.UtcNow
        );
        return Ok(ApiResponse<UserDto>.Ok(user));
    }

    [HttpPost("forgot-password")]
    public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequest req, CancellationToken ct)
    {
        await _auth.ForgotPasswordAsync(req.Email, ct);
        return Ok(ApiResponse.Ok("If that email exists, a reset link has been sent."));
    }

    private Guid GetUserId() =>
        Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
}
