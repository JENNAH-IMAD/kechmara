namespace Kechmara.API.DTOs.Payment;

public class CreatePaymentIntentRequest
{
    public Guid OrderId { get; set; }
}

public class ConfirmPaymentRequest
{
    public Guid OrderId { get; set; }
    public string PaymentIntentId { get; set; } = string.Empty;
}

public class PaymentDto
{
    public Guid Id { get; set; }
    public Guid OrderId { get; set; }
    public string PaymentProvider { get; set; } = string.Empty;
    public string? TransactionId { get; set; }
    public decimal Amount { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}

public class PaymentIntentResponse
{
    public string ClientSecret { get; set; } = string.Empty;
    public string PaymentIntentId { get; set; } = string.Empty;
    public decimal Amount { get; set; }
}
