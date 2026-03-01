using Kechmara.API.DTOs.Auth;
using Kechmara.API.Entities;
using Kechmara.API.Helpers;
using Kechmara.API.Repositories;
using Kechmara.API.Services.Interfaces;

namespace Kechmara.API.Services;

public class AuthService : IAuthService
{
    private readonly IUnitOfWork _uow;
    private readonly IJwtHelper _jwt;
    private readonly ILogger<AuthService> _logger;

    public AuthService(IUnitOfWork uow, IJwtHelper jwt, ILogger<AuthService> logger)
    {
        _uow = uow; _jwt = jwt; _logger = logger;
    }

    public async Task<AuthResponse> RegisterAsync(RegisterRequest req, CancellationToken ct = default)
    {
        var repo = _uow.Repository<User>();
        if (await repo.AnyAsync(u => u.Email == req.Email.ToLower(), ct))
            throw new InvalidOperationException("Email already registered.");

        var user = new User
        {
            FirstName = req.FirstName.Trim(), LastName = req.LastName.Trim(),
            Email = req.Email.ToLower().Trim(),
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.Password),
            PhoneNumber = req.PhoneNumber, Role = "Customer",
        };
        await repo.AddAsync(user, ct);
        await _uow.Repository<Cart>().AddAsync(new Cart { UserId = user.Id }, ct);
        await _uow.SaveChangesAsync(ct);

        _logger.LogInformation("New user registered: {Email}", user.Email);
        return BuildAuthResponse(user);
    }

    public async Task<AuthResponse> LoginAsync(LoginRequest req, CancellationToken ct = default)
    {
        var user = await _uow.Repository<User>().FindOneAsync(u => u.Email == req.Email.ToLower(), ct)
            ?? throw new UnauthorizedAccessException("Invalid email or password.");

        if (!BCrypt.Net.BCrypt.Verify(req.Password, user.PasswordHash))
            throw new UnauthorizedAccessException("Invalid email or password.");

        _logger.LogInformation("User logged in: {Email}", user.Email);
        return await PersistRefreshAsync(user, ct);
    }

    public async Task<AuthResponse> RefreshTokenAsync(string refreshToken, CancellationToken ct = default)
    {
        var user = await _uow.Repository<User>().FindOneAsync(
            u => u.RefreshToken == refreshToken && u.RefreshTokenExpiry > DateTime.UtcNow, ct)
            ?? throw new UnauthorizedAccessException("Invalid or expired refresh token.");
        return await PersistRefreshAsync(user, ct);
    }

    public async Task LogoutAsync(Guid userId, CancellationToken ct = default)
    {
        var user = await _uow.Repository<User>().GetByIdAsync(userId, ct);
        if (user is null) return;
        user.RefreshToken = null; user.RefreshTokenExpiry = null;
        _uow.Repository<User>().Update(user);
        await _uow.SaveChangesAsync(ct);
    }

    public async Task<bool> ForgotPasswordAsync(string email, CancellationToken ct = default)
    {
        var user = await _uow.Repository<User>().FindOneAsync(u => u.Email == email.ToLower(), ct);
        if (user is null) return false;
        _logger.LogInformation("Password reset requested for {Email}", email);
        return true;
    }

    private async Task<AuthResponse> PersistRefreshAsync(User user, CancellationToken ct)
    {
        user.RefreshToken = _jwt.GenerateRefreshToken();
        user.RefreshTokenExpiry = DateTime.UtcNow.AddDays(30);
        _uow.Repository<User>().Update(user);
        await _uow.SaveChangesAsync(ct);
        return BuildAuthResponse(user);
    }

    private AuthResponse BuildAuthResponse(User user) => new(
        AccessToken: _jwt.GenerateAccessToken(user),
        RefreshToken: user.RefreshToken ?? _jwt.GenerateRefreshToken(),
        ExpiresAt: DateTime.UtcNow.AddHours(1),
        User: new UserDto(user.Id, user.FirstName, user.LastName, user.Email,
            user.PhoneNumber, user.Role, user.IsEmailVerified, user.CreatedAt)
    );
}
