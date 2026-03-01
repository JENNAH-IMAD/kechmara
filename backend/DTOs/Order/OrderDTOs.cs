using Kechmara.API.DTOs.Payment;

namespace Kechmara.API.DTOs.Order;

public class CreateOrderRequest
{
    public string ShippingAddress { get; set; } = string.Empty;
    public string PaymentMethod { get; set; } = "CashOnDelivery";
    public string? CouponCode { get; set; }
    public string? Notes { get; set; }
    public decimal ShippingCost { get; set; } = 12;
}

public class CreateGuestOrderRequest
{
    public string GuestEmail { get; set; } = string.Empty;
    public string GuestFirstName { get; set; } = string.Empty;
    public string GuestLastName { get; set; } = string.Empty;
    public string? GuestPhone { get; set; }
    public string ShippingAddress { get; set; } = string.Empty;
    public string PaymentMethod { get; set; } = "CashOnDelivery";
    public string? CouponCode { get; set; }
    public string? Notes { get; set; }
    public decimal ShippingCost { get; set; } = 12;
    public List<GuestOrderItemRequest> Items { get; set; } = new();
}

public class GuestOrderItemRequest
{
    public Guid ProductId { get; set; }
    public int Quantity { get; set; }
    public Guid? VariantId { get; set; }
}

public class UpdateOrderStatusRequest
{
    public string Status { get; set; } = string.Empty;
    public string? PaymentStatus { get; set; }
    public string? TrackingNumber { get; set; }
}

public class OrderDto
{
    public Guid Id { get; set; }
    public string OrderNumber { get; set; } = string.Empty;
    public decimal TotalAmount { get; set; }
    public string Status { get; set; } = string.Empty;
    public string PaymentStatus { get; set; } = string.Empty;
    public string ShippingAddress { get; set; } = string.Empty;
    public string PaymentMethod { get; set; } = string.Empty;
    public string? CouponCode { get; set; }
    public decimal? DiscountAmount { get; set; }
    public decimal ShippingCost { get; set; }
    public string? Notes { get; set; }
    public string? TrackingNumber { get; set; }
    // Guest order fields
    public bool IsGuestOrder { get; set; }
    public string? GuestEmail { get; set; }
    public string? GuestName { get; set; }
    // Computed customer info (works for both guest and auth)
    public string? CustomerName { get; set; }
    public string? CustomerEmail { get; set; }
    public DateTime CreatedAt { get; set; }
    public List<OrderItemDto> Items { get; set; } = new();
    public PaymentDto? Payment { get; set; }
}

public class OrderItemDto
{
    public Guid Id { get; set; }
    public Guid ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public string? ImageUrl { get; set; }
    public int Quantity { get; set; }
    public decimal Price { get; set; }
    public decimal SubTotal => Price * Quantity;
}
