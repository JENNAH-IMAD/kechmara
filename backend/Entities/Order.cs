namespace Kechmara.API.Entities;

public class Order
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string OrderNumber { get; set; } = string.Empty;
    public Guid? UserId { get; set; }    // null for guest orders
    public decimal TotalAmount { get; set; }
    public decimal ShippingCost { get; set; } = 12;
    public string Status { get; set; } = "Pending";
    public string PaymentStatus { get; set; } = "Unpaid";
    public string ShippingAddress { get; set; } = string.Empty;
    public string PaymentMethod { get; set; } = "CashOnDelivery";
    public string? CouponCode { get; set; }
    public decimal? DiscountAmount { get; set; }
    public string? Notes { get; set; }
    public string? TrackingNumber { get; set; }
    // Guest order fields
    public bool IsGuestOrder { get; set; } = false;
    public string? GuestEmail { get; set; }
    public string? GuestFirstName { get; set; }
    public string? GuestLastName { get; set; }
    public string? GuestPhone { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public User? User { get; set; }
    public ICollection<OrderItem> Items { get; set; } = new List<OrderItem>();
    public Payment? Payment { get; set; }
}
