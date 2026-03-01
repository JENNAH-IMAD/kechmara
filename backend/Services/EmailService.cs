namespace Kechmara.API.Services;

public class EmailService
{
    private readonly ILogger<EmailService> _logger;
    public EmailService(ILogger<EmailService> logger) => _logger = logger;

    public Task SendWelcomeEmailAsync(string email, string firstName)
    {
        _logger.LogInformation("Welcome email → {Email}", email);
        return Task.CompletedTask;
    }

    public Task SendOrderConfirmationAsync(string email, string orderNumber, decimal total)
    {
        _logger.LogInformation("Order confirmation → {Email} order {Order}", email, orderNumber);
        return Task.CompletedTask;
    }
}
