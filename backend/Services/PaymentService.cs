using Kechmara.API.Data;
using Kechmara.API.DTOs.Payment;
using Kechmara.API.Entities;
using Kechmara.API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using Stripe;

namespace Kechmara.API.Services;

public class PaymentService : IPaymentService
{
    private readonly ApplicationDbContext _ctx;
    private readonly IConfiguration _config;
    private readonly ILogger<PaymentService> _logger;

    public PaymentService(ApplicationDbContext ctx, IConfiguration config, ILogger<PaymentService> logger)
    {
        _ctx = ctx; _config = config; _logger = logger;
        StripeConfiguration.ApiKey = _config["Stripe:SecretKey"];
    }

    public async Task<PaymentIntentResponse> CreatePaymentIntentAsync(Guid orderId, CancellationToken ct = default)
    {
        var order = await _ctx.Orders.FirstOrDefaultAsync(o => o.Id == orderId, ct)
            ?? throw new KeyNotFoundException("Order not found.");

        if (order.PaymentMethod != "Stripe")
            throw new InvalidOperationException("Order does not use Stripe payment.");

        var service = new PaymentIntentService();
        var intent = await service.CreateAsync(new PaymentIntentCreateOptions
        {
            Amount = (long)(order.TotalAmount * 100),
            Currency = "usd",
            Metadata = new Dictionary<string, string>
            {
                ["orderId"] = orderId.ToString(),
                ["orderNumber"] = order.OrderNumber,
            },
        });

        var payment = await _ctx.Payments.FirstOrDefaultAsync(p => p.OrderId == orderId, ct);
        if (payment is null)
        {
            payment = new Kechmara.API.Entities.Payment
            {
                OrderId = orderId, PaymentProvider = "Stripe",
                Amount = order.TotalAmount, Status = "Pending",
                StripePaymentIntentId = intent.Id,
            };
            _ctx.Payments.Add(payment);
        }
        else { payment.StripePaymentIntentId = intent.Id; }

        await _ctx.SaveChangesAsync(ct);
        _logger.LogInformation("Payment intent {IntentId} created for order {OrderId}", intent.Id, orderId);

        return new PaymentIntentResponse
        {
            ClientSecret = intent.ClientSecret,
            PaymentIntentId = intent.Id,
            Amount = order.TotalAmount,
        };
    }

    public async Task<bool> ConfirmPaymentAsync(ConfirmPaymentRequest req, CancellationToken ct = default)
    {
        var order = await _ctx.Orders.Include(o => o.Payment)
            .FirstOrDefaultAsync(o => o.Id == req.OrderId, ct)
            ?? throw new KeyNotFoundException("Order not found.");

        var service = new PaymentIntentService();
        var intent = await service.GetAsync(req.PaymentIntentId);

        if (intent.Status != "succeeded")
            throw new InvalidOperationException("Payment has not been completed.");

        if (order.Payment is not null)
        {
            order.Payment.Status = "Completed";
            order.Payment.TransactionId = intent.Id;
        }
        order.PaymentStatus = "Paid"; order.Status = "Processing"; order.UpdatedAt = DateTime.UtcNow;
        await _ctx.SaveChangesAsync(ct);
        return true;
    }

    public async Task<PaymentDto?> GetPaymentByOrderAsync(Guid orderId, CancellationToken ct = default)
    {
        var p = await _ctx.Payments.FirstOrDefaultAsync(x => x.OrderId == orderId, ct);
        if (p is null) return null;
        return new PaymentDto
        {
            Id = p.Id, OrderId = p.OrderId, PaymentProvider = p.PaymentProvider,
            TransactionId = p.TransactionId, Amount = p.Amount, Status = p.Status, CreatedAt = p.CreatedAt,
        };
    }
}

