using FluentValidation;
using FluentValidation.AspNetCore;
using Kechmara.API.Data;
using Kechmara.API.Helpers;
using Kechmara.API.Middleware;
using Kechmara.API.Repositories;
using Kechmara.API.Services;
using Kechmara.API.Services.Interfaces;
using Kechmara.API.Validators;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using Serilog;
using System.Text;

Log.Logger = new LoggerConfiguration().WriteTo.Console().CreateBootstrapLogger();

try
{
    var builder = WebApplication.CreateBuilder(args);

    builder.Host.UseSerilog((ctx, lc) =>
        lc.ReadFrom.Configuration(ctx.Configuration).Enrich.FromLogContext()
          .Enrich.WithProperty("Application", "Kechmara.API"));

    builder.Services.AddDbContext<ApplicationDbContext>(opt =>
        opt.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection"),
            npgsql => npgsql.EnableRetryOnFailure(3)));

    builder.Services.AddScoped<IUnitOfWork, UnitOfWork>();
    builder.Services.AddScoped<IAuthService,     AuthService>();
    builder.Services.AddScoped<IProductService,  ProductService>();
    builder.Services.AddScoped<ICategoryService, CategoryService>();
    builder.Services.AddScoped<ICartService,     CartService>();
    builder.Services.AddScoped<IOrderService,    OrderService>();
    builder.Services.AddScoped<IPaymentService,  PaymentService>();
    builder.Services.AddScoped<IAdminService,    AdminService>();
    builder.Services.AddScoped<EmailService>();
    builder.Services.AddScoped<IJwtHelper,       JwtHelper>();

    var jwtKey = builder.Configuration["Jwt:Key"]!;
    builder.Services
        .AddAuthentication(opt =>
        {
            opt.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
            opt.DefaultChallengeScheme    = JwtBearerDefaults.AuthenticationScheme;
        })
        .AddJwtBearer(opt =>
        {
            opt.TokenValidationParameters = new TokenValidationParameters
            {
                ValidateIssuerSigningKey = true,
                IssuerSigningKey         = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
                ValidateIssuer           = true,
                ValidIssuer              = builder.Configuration["Jwt:Issuer"],
                ValidateAudience         = true,
                ValidAudience            = builder.Configuration["Jwt:Audience"],
                ValidateLifetime         = true,
                ClockSkew                = TimeSpan.Zero,
            };
            opt.Events = new JwtBearerEvents
            {
                OnChallenge = ctx =>
                {
                    ctx.HandleResponse();
                    ctx.Response.StatusCode  = 401;
                    ctx.Response.ContentType = "application/json";
                    return ctx.Response.WriteAsync("""{"success":false,"message":"Authentication required."}""");
                },
                OnForbidden = ctx =>
                {
                    ctx.Response.StatusCode  = 403;
                    ctx.Response.ContentType = "application/json";
                    return ctx.Response.WriteAsync("""{"success":false,"message":"Access denied."}""");
                },
            };
        });
    builder.Services.AddAuthorization();

    var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
        ?? new[] { "http://localhost:5173" };
    builder.Services.AddCors(opt =>
        opt.AddPolicy("KechmaraCors", p => p.WithOrigins(allowedOrigins)
            .AllowAnyHeader().AllowAnyMethod().AllowCredentials()));

    builder.Services.AddControllers()
        .AddJsonOptions(opt =>
            opt.JsonSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase);

    // Return consistent ApiResponse for validation errors (400),
    // so the frontend can show the actual validation message(s).
    builder.Services.Configure<ApiBehaviorOptions>(opt =>
    {
        opt.InvalidModelStateResponseFactory = ctx =>
        {
            var errors = ctx.ModelState.Values
                .SelectMany(v => v.Errors)
                .Select(e => string.IsNullOrWhiteSpace(e.ErrorMessage) ? "Invalid request." : e.ErrorMessage)
                .Distinct()
                .ToList();
            return new BadRequestObjectResult(ApiResponse.Fail("Validation failed.", errors));
        };
    });

    builder.Services
        .AddFluentValidationAutoValidation()
        .AddFluentValidationClientsideAdapters()
        .AddValidatorsFromAssemblyContaining<RegisterValidator>();

    builder.Services.AddEndpointsApiExplorer();
    builder.Services.AddSwaggerGen(c =>
    {
        c.SwaggerDoc("v1", new OpenApiInfo
        {
            Title = "🏰 Kechmara API", Version = "v1",
            Description = "E-commerce REST API for Kechmara — .NET 8",
        });
        var jwtScheme = new OpenApiSecurityScheme
        {
            Name = "Authorization", Description = "Enter **Bearer {token}**",
            In = ParameterLocation.Header, Type = SecuritySchemeType.Http,
            Scheme = JwtBearerDefaults.AuthenticationScheme, BearerFormat = "JWT",
            Reference = new OpenApiReference { Id = JwtBearerDefaults.AuthenticationScheme, Type = ReferenceType.SecurityScheme },
        };
        c.AddSecurityDefinition(jwtScheme.Reference.Id, jwtScheme);
        c.AddSecurityRequirement(new OpenApiSecurityRequirement { { jwtScheme, Array.Empty<string>() } });
    });

    builder.Services.AddHealthChecks();

    var app = builder.Build();

    using (var scope = app.Services.CreateScope())
    {
        var ctx = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        // SeedData.SeedAsync will call EnsureCreated et n'effacera pas les
        // données existantes; la base ne sera plus recréée à chaque démarrage.
        await SeedData.SeedAsync(ctx);
    }

    app.UseExceptionMiddleware();
    app.UseSerilogRequestLogging();
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "Kechmara API v1");
        c.RoutePrefix = "swagger";
        c.DisplayRequestDuration();
    });

    app.UseHttpsRedirection();
    app.UseCors("KechmaraCors");
    app.UseStaticFiles();
    app.UseAuthentication();
    app.UseAuthorization();
    app.MapControllers();
    app.MapHealthChecks("/health");
    app.MapGet("/", () => Results.Redirect("/swagger")).ExcludeFromDescription();

    Log.Information("🏰 Kechmara API starting on {Env}", app.Environment.EnvironmentName);
    await app.RunAsync();
}
catch (Exception ex) { Log.Fatal(ex, "Kechmara API terminated unexpectedly."); }
finally { Log.CloseAndFlush(); }
