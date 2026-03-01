using Kechmara.API.DTOs.Payment;
using Kechmara.API.Helpers;
using Kechmara.API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Kechmara.API.Controllers;

[ApiController]
[Route("api/payments")]
[Authorize]
[Produces("application/json")]
public class PaymentsController : ControllerBase
{
    private readonly IPaymentService _payments;
    public PaymentsController(IPaymentService payments) => _payments = payments;

    [HttpPost("intent")]
    public async Task<IActionResult> CreateIntent([FromBody] CreatePaymentIntentRequest req, CancellationToken ct)
    {
        var intent = await _payments.CreatePaymentIntentAsync(req.OrderId, ct);
        return Ok(ApiResponse<PaymentIntentResponse>.Ok(intent));
    }

    [HttpPost("confirm")]
    public async Task<IActionResult> Confirm([FromBody] ConfirmPaymentRequest req, CancellationToken ct)
    {
        await _payments.ConfirmPaymentAsync(req, ct);
        return Ok(ApiResponse.Ok("Payment confirmed. Order is now processing."));
    }

    [HttpGet("order/{orderId:guid}")]
    public async Task<IActionResult> GetByOrder(Guid orderId, CancellationToken ct)
    {
        var payment = await _payments.GetPaymentByOrderAsync(orderId, ct);
        if (payment is null) return NotFound(ApiResponse.Fail("Payment not found."));
        return Ok(ApiResponse<PaymentDto>.Ok(payment));
    }
}
