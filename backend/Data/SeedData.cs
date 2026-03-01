using Kechmara.API.Entities;
using Microsoft.EntityFrameworkCore;

namespace Kechmara.API.Data;

public static class SeedData
{
    public static async Task SeedAsync(ApplicationDbContext context)
    {
        await context.Database.EnsureCreatedAsync();

        // ── Admin user ────────────────────────────────────────────────────────
        if (!await context.Users.AnyAsync())
        {
            context.Users.Add(new User
            {
                FirstName = "Admin", LastName = "Kechmara",
                Email = "admin@kechmara.com",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123456"),
                Role = "Admin", IsEmailVerified = true,
            });
            await context.SaveChangesAsync();
        }

        // ── Reset if old non-clothing categories exist ────────────────────────
        bool hasOldCategories = await context.Categories.AnyAsync(c =>
            c.Name == "Electronics" || c.Name == "Beauty" ||
            c.Name == "Home & Garden" || c.Name == "Sports" ||
            c.Name == "Fashion");

        if (hasOldCategories)
        {
            // Delete in correct FK dependency order using ExecuteDeleteAsync
            // (translates to direct SQL DELETE — no change tracker needed)
            await context.Payments.ExecuteDeleteAsync();        // Payments → Orders (Cascade)
            await context.OrderItems.ExecuteDeleteAsync();      // OrderItems → Product (Restrict!) → must go first
            await context.Orders.ExecuteDeleteAsync();          // Orders → User (Restrict)
            await context.CartItems.ExecuteDeleteAsync();       // CartItems → Product (Cascade)
            await context.Carts.ExecuteDeleteAsync();           // Carts → User (Cascade)
            await context.ProductImages.ExecuteDeleteAsync();   // ProductImages → Product (Cascade)
            await context.Products.ExecuteDeleteAsync();        // Products → Category (Restrict!) → must go before Categories
            await context.Categories.ExecuteDeleteAsync();
            await context.Coupons.ExecuteDeleteAsync();
        }

        // ── Clothing categories & products ────────────────────────────────────
        if (!await context.Categories.AnyAsync())
        {
            var cats = new List<Category>
            {
                new() { Name = "T-Shirts & Tops",     Description = "Essential everyday tees, polos and lightweight tops" },
                new() { Name = "Shirts",               Description = "Dress shirts, casual shirts and overshirts" },
                new() { Name = "Jackets & Outerwear",  Description = "Bombers, coaches, leather jackets and coats" },
                new() { Name = "Trousers & Pants",     Description = "Slim, relaxed and wide-leg trousers, chinos and denim" },
                new() { Name = "Dresses & Skirts",     Description = "Midi dresses, mini dresses, A-line and wrap skirts" },
                new() { Name = "Knitwear",             Description = "Sweaters, cardigans and knit vests" },
                new() { Name = "Accessories",          Description = "Bags, belts, caps, scarves and jewellery" },
                new() { Name = "Exclusives",           Description = "Limited edition and exclusive Kechmara pieces" },
            };
            context.Categories.AddRange(cats);
            await context.SaveChangesAsync();

            // cat indices: 0=T-Shirts, 1=Shirts, 2=Jackets, 3=Trousers, 4=Dresses, 5=Knitwear, 6=Accessories, 7=Exclusives

            context.Products.AddRange(new List<Product>
            {
                // ── MEN — T-Shirts & Tops ──────────────────────────────────
                new() {
                    Name = "KM Essential White Tee", SKU = "KM-TS-001",
                    Description = "Notre t-shirt signature en coton pima 200g. Coupe droite, col rond renforcé. La base de toute garde-robe.",
                    Price = 450m, StockQuantity = 80,
                    Brand = "Kechmara", Gender = "Men", Material = "Cotton",
                    Rating = 4.9, ReviewCount = 312, IsFeatured = true, CategoryId = cats[0].Id,
                    Images = new List<ProductImage> {
                        new() { ImageUrl = "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80", IsMain = true }
                    }
                },
                new() {
                    Name = "KM Washed Graphic Tee", SKU = "KM-TS-002",
                    Description = "T-shirt graphique vintage-wash avec artwork exclusif Kechmara brodé. Coton organique 180g.",
                    Price = 650m, DiscountPrice = 520m, StockQuantity = 45,
                    Brand = "Kechmara", Gender = "Men", Material = "Cotton",
                    Rating = 4.7, ReviewCount = 198, IsFeatured = true, CategoryId = cats[0].Id,
                    Images = new List<ProductImage> {
                        new() { ImageUrl = "https://images.unsplash.com/photo-1618354691438-25bc04584c23?w=600&q=80", IsMain = true }
                    }
                },
                new() {
                    Name = "KM Polo Piqué", SKU = "KM-TS-003",
                    Description = "Polo classique en coton piqué double fil. Col côtelé, deux boutons nacre. Coupe slim.",
                    Price = 780m, StockQuantity = 60,
                    Brand = "Kechmara", Gender = "Men", Material = "Cotton",
                    Rating = 4.8, ReviewCount = 145, IsFeatured = false, CategoryId = cats[0].Id,
                    Images = new List<ProductImage> {
                        new() { ImageUrl = "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=600&q=80", IsMain = true }
                    }
                },

                // ── MEN — Shirts ──────────────────────────────────────────
                new() {
                    Name = "KM Oxford Button-Down", SKU = "KM-SH-001",
                    Description = "Chemise Oxford 100% coton. Col button-down, poche poitrine. Idéale en casual ou smart-casual.",
                    Price = 980m, StockQuantity = 55,
                    Brand = "Kechmara", Gender = "Men", Material = "Cotton",
                    Rating = 4.8, ReviewCount = 267, IsFeatured = true, CategoryId = cats[1].Id,
                    Images = new List<ProductImage> {
                        new() { ImageUrl = "https://images.unsplash.com/photo-1603252109303-2751441dd157?w=600&q=80", IsMain = true }
                    }
                },
                new() {
                    Name = "KM Linen Overshirt", SKU = "KM-SH-002",
                    Description = "Overshirt en lin lavé. Coupe boxy, poches patch. Parfaite sur un tee ou portée seule.",
                    Price = 1100m, DiscountPrice = 880m, StockQuantity = 35,
                    Brand = "Kechmara", Gender = "Men", Material = "Linen",
                    Rating = 4.6, ReviewCount = 89, IsFeatured = false, CategoryId = cats[1].Id,
                    Images = new List<ProductImage> {
                        new() { ImageUrl = "https://images.unsplash.com/photo-1589310243389-96a5483213a8?w=600&q=80", IsMain = true }
                    }
                },

                // ── MEN — Jackets ─────────────────────────────────────────
                new() {
                    Name = "KM Varsity Bomber", SKU = "KM-JK-001",
                    Description = "Bomber varsity en laine bouillie avec bandes contrastées en cuir. Doublure satin imprimé.",
                    Price = 2800m, StockQuantity = 20,
                    Brand = "Kechmara", Gender = "Men", Material = "Wool",
                    Rating = 4.9, ReviewCount = 78, IsFeatured = true, CategoryId = cats[2].Id,
                    Images = new List<ProductImage> {
                        new() { ImageUrl = "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&q=80", IsMain = true }
                    }
                },
                new() {
                    Name = "KM Coach Jacket", SKU = "KM-JK-002",
                    Description = "Coach jacket nylon ripstop léger. Col droit, poches zippées, logo brodé dos.",
                    Price = 1950m, StockQuantity = 30,
                    Brand = "Kechmara", Gender = "Men", Material = "Polyester",
                    Rating = 4.7, ReviewCount = 134, IsFeatured = false, CategoryId = cats[2].Id,
                    Images = new List<ProductImage> {
                        new() { ImageUrl = "https://images.unsplash.com/photo-1548126032-079a0fb0099d?w=600&q=80", IsMain = true }
                    }
                },

                // ── MEN — Trousers ───────────────────────────────────────
                new() {
                    Name = "KM Slim Chino", SKU = "KM-TR-001",
                    Description = "Chino slim en coton stretch. Ceinture élastiquée dos, taille réglable. Incontournable.",
                    Price = 1200m, StockQuantity = 65,
                    Brand = "Kechmara", Gender = "Men", Material = "Cotton",
                    Rating = 4.7, ReviewCount = 221, IsFeatured = true, CategoryId = cats[3].Id,
                    Images = new List<ProductImage> {
                        new() { ImageUrl = "https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&q=80", IsMain = true }
                    }
                },
                new() {
                    Name = "KM Wide Leg Linen Trouser", SKU = "KM-TR-002",
                    Description = "Pantalon wide-leg en lin naturel. Taille haute élastiquée, tombé fluide.",
                    Price = 1400m, StockQuantity = 40,
                    Brand = "Kechmara", Gender = "Men", Material = "Linen",
                    Rating = 4.5, ReviewCount = 67, IsFeatured = false, CategoryId = cats[3].Id,
                    Images = new List<ProductImage> {
                        new() { ImageUrl = "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600&q=80", IsMain = true }
                    }
                },

                // ── WOMEN — T-Shirts & Tops ───────────────────────────────
                new() {
                    Name = "KM Ribbed Tank Top", SKU = "KM-TS-W01",
                    Description = "Top côtelé en jersey fin, bretelles larges. Coupe ajustée, longueur crop.",
                    Price = 380m, StockQuantity = 90,
                    Brand = "Kechmara", Gender = "Women", Material = "Cotton",
                    Rating = 4.8, ReviewCount = 445, IsFeatured = true, CategoryId = cats[0].Id,
                    Images = new List<ProductImage> {
                        new() { ImageUrl = "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=600&q=80", IsMain = true }
                    }
                },
                new() {
                    Name = "KM Silk Camisole", SKU = "KM-TS-W02",
                    Description = "Caraco en soie naturelle, fines bretelles réglables. Luxe au quotidien.",
                    Price = 1200m, StockQuantity = 30,
                    Brand = "Kechmara", Gender = "Women", Material = "Silk",
                    Rating = 4.9, ReviewCount = 89, IsFeatured = false, CategoryId = cats[0].Id,
                    Images = new List<ProductImage> {
                        new() { ImageUrl = "https://images.unsplash.com/photo-1529635696845-32a8e6d8b0c0?w=600&q=80", IsMain = true }
                    }
                },

                // ── WOMEN — Shirts ───────────────────────────────────────
                new() {
                    Name = "KM Silk Blouse", SKU = "KM-SH-W01",
                    Description = "Blouse en soie de mûrier, col lavallière. Manches bouffantes, boutons nacre.",
                    Price = 1850m, DiscountPrice = 1480m, StockQuantity = 25,
                    Brand = "Kechmara", Gender = "Women", Material = "Silk",
                    Rating = 4.9, ReviewCount = 156, IsFeatured = true, CategoryId = cats[1].Id,
                    Images = new List<ProductImage> {
                        new() { ImageUrl = "https://images.unsplash.com/photo-1485968579580-b6d095142e6e?w=600&q=80", IsMain = true }
                    }
                },

                // ── WOMEN — Jackets ──────────────────────────────────────
                new() {
                    Name = "KM Tailored Blazer", SKU = "KM-JK-W01",
                    Description = "Blazer tailleur en laine crépon. Col tailleur, poches fendues. Doublure TENCEL.",
                    Price = 2600m, StockQuantity = 22,
                    Brand = "Kechmara", Gender = "Women", Material = "Wool",
                    Rating = 4.8, ReviewCount = 112, IsFeatured = true, CategoryId = cats[2].Id,
                    Images = new List<ProductImage> {
                        new() { ImageUrl = "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=600&q=80", IsMain = true }
                    }
                },
                new() {
                    Name = "KM Leather Moto Jacket", SKU = "KM-JK-W02",
                    Description = "Veste moto en cuir végétal pleine fleur. Zip asymétrique, épaulettes.",
                    Price = 3800m, StockQuantity = 15,
                    Brand = "Kechmara", Gender = "Women", Material = "Leather",
                    Rating = 4.7, ReviewCount = 63, IsFeatured = false, CategoryId = cats[2].Id,
                    Images = new List<ProductImage> {
                        new() { ImageUrl = "https://images.unsplash.com/photo-1551803091-e20673f15770?w=600&q=80", IsMain = true }
                    }
                },

                // ── WOMEN — Dresses & Skirts ─────────────────────────────
                new() {
                    Name = "KM Linen Midi Dress", SKU = "KM-DR-W01",
                    Description = "Robe midi en lin lavé. Col V, manches 3/4, ceinture à nouer.",
                    Price = 1600m, StockQuantity = 38,
                    Brand = "Kechmara", Gender = "Women", Material = "Linen",
                    Rating = 4.8, ReviewCount = 234, IsFeatured = true, CategoryId = cats[4].Id,
                    Images = new List<ProductImage> {
                        new() { ImageUrl = "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&q=80", IsMain = true }
                    }
                },
                new() {
                    Name = "KM Satin Wrap Dress", SKU = "KM-DR-W02",
                    Description = "Robe portefeuille en satin de viscose. Décolleté en V. Soirée ou jour.",
                    Price = 1900m, StockQuantity = 20,
                    Brand = "Kechmara", Gender = "Women", Material = "Silk",
                    Rating = 4.6, ReviewCount = 98, IsFeatured = false, CategoryId = cats[4].Id,
                    Images = new List<ProductImage> {
                        new() { ImageUrl = "https://images.unsplash.com/photo-1583496661160-fb5218afa9a7?w=600&q=80", IsMain = true }
                    }
                },

                // ── KNITWEAR ─────────────────────────────────────────────
                new() {
                    Name = "KM Merino Crewneck", SKU = "KM-KN-001",
                    Description = "Pull ras-du-cou en mérinos extra-fin certifié ZQ. Douceur exceptionnelle. Homme & Femme.",
                    Price = 1800m, StockQuantity = 50,
                    Brand = "Kechmara", Gender = "Unisex", Material = "Wool",
                    Rating = 4.9, ReviewCount = 189, IsFeatured = true, CategoryId = cats[5].Id,
                    Images = new List<ProductImage> {
                        new() { ImageUrl = "https://images.unsplash.com/photo-1614093302611-8efc7558e638?w=600&q=80", IsMain = true }
                    }
                },
                new() {
                    Name = "KM Cashmere Cardigan", SKU = "KM-KN-002",
                    Description = "Cardigan en cachemire grade A, 2 fils. Boutons nacre, poches côté. Luxe absolu.",
                    Price = 3200m, StockQuantity = 18,
                    Brand = "Kechmara", Gender = "Unisex", Material = "Cashmere",
                    Rating = 4.9, ReviewCount = 77, IsFeatured = true, CategoryId = cats[5].Id,
                    Images = new List<ProductImage> {
                        new() { ImageUrl = "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=600&q=80", IsMain = true }
                    }
                },

                // ── ACCESSORIES ──────────────────────────────────────────
                new() {
                    Name = "KM Canvas Tote", SKU = "KM-AC-001",
                    Description = "Tote bag en canvas 100% coton épais. Anses longues, poche intérieure zippée. Logo brodé KM.",
                    Price = 650m, StockQuantity = 100,
                    Brand = "Kechmara", Gender = "Unisex", Material = "Cotton",
                    Rating = 4.8, ReviewCount = 423, IsFeatured = true, CategoryId = cats[6].Id,
                    Images = new List<ProductImage> {
                        new() { ImageUrl = "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80", IsMain = true }
                    }
                },
                new() {
                    Name = "KM Leather Belt", SKU = "KM-AC-002",
                    Description = "Ceinture en cuir pleine fleur tannage végétal. Boucle laiton brossé. Largeur 35mm.",
                    Price = 580m, StockQuantity = 60,
                    Brand = "Kechmara", Gender = "Unisex", Material = "Leather",
                    Rating = 4.7, ReviewCount = 145, IsFeatured = false, CategoryId = cats[6].Id,
                    Images = new List<ProductImage> {
                        new() { ImageUrl = "https://images.unsplash.com/photo-1585386959984-a4155224a1ad?w=600&q=80", IsMain = true }
                    }
                },
                new() {
                    Name = "KM Cashmere Scarf", SKU = "KM-AC-003",
                    Description = "Écharpe en cachemire pur, tissage sergé. Franges finies à la main. 180cm × 30cm.",
                    Price = 950m, StockQuantity = 40,
                    Brand = "Kechmara", Gender = "Unisex", Material = "Cashmere",
                    Rating = 4.9, ReviewCount = 201, IsFeatured = false, CategoryId = cats[6].Id,
                    Images = new List<ProductImage> {
                        new() { ImageUrl = "https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?w=600&q=80", IsMain = true }
                    }
                },
                new() {
                    Name = "KM Signature Cap", SKU = "KM-AC-004",
                    Description = "Casquette 6-panel en coton lavé. Logo KM brodé 3D. Fermeture ajustable métal.",
                    Price = 480m, StockQuantity = 75,
                    Brand = "Kechmara", Gender = "Unisex", Material = "Cotton",
                    Rating = 4.6, ReviewCount = 289, IsFeatured = false, CategoryId = cats[6].Id,
                    Images = new List<ProductImage> {
                        new() { ImageUrl = "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=600&q=80", IsMain = true }
                    }
                },

                // ── EXCLUSIVES ────────────────────────────────────────────
                new() {
                    Name = "KM × Artisan Embroidered Shirt", SKU = "KM-EX-001",
                    Description = "Chemise en coton popeline avec broderies artisanales à la main. Édition limitée 50 pièces. Certificat inclus.",
                    Price = 3500m, StockQuantity = 8,
                    Brand = "Kechmara", Gender = "Unisex", Material = "Cotton",
                    Rating = 5.0, ReviewCount = 34, IsFeatured = true, CategoryId = cats[7].Id,
                    Images = new List<ProductImage> {
                        new() { ImageUrl = "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600&q=80", IsMain = true }
                    }
                },
                new() {
                    Name = "KM Heritage Wool Coat", SKU = "KM-EX-002",
                    Description = "Manteau en lainage double face, savoir-faire marocain. Boutonnage caché, col châle. 100 pièces numérotées.",
                    Price = 6500m, StockQuantity = 5,
                    Brand = "Kechmara", Gender = "Unisex", Material = "Wool",
                    Rating = 5.0, ReviewCount = 22, IsFeatured = true, CategoryId = cats[7].Id,
                    Images = new List<ProductImage> {
                        new() { ImageUrl = "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=600&q=80", IsMain = true }
                    }
                },
            });

            await context.SaveChangesAsync();
        }

        // ── Coupons ───────────────────────────────────────────────────────────
        if (!await context.Coupons.AnyAsync())
        {
            context.Coupons.AddRange(
                new Coupon { Code = "WELCOME30",  DiscountPercentage = 30, ExpirationDate = DateTime.UtcNow.AddYears(1),  IsActive = true },
                new Coupon { Code = "KECHMARA15", DiscountPercentage = 15, ExpirationDate = DateTime.UtcNow.AddMonths(6), IsActive = true },
                new Coupon { Code = "KM50",       DiscountPercentage = 50, ExpirationDate = DateTime.UtcNow.AddMonths(1), IsActive = true, MaxUsage = 10 }
            );
            await context.SaveChangesAsync();
        }
    }
}
