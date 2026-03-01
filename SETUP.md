# 🏰 KECHMARA — Guide de démarrage

## Prérequis

- .NET 8 SDK
- PostgreSQL 14+
- Node.js 18+

---

## ▶️ Démarrage rapide

### 1. Configurer la base de données

Modifier `backend/appsettings.Development.json` :
```json
"DefaultConnection": "Host=localhost;Database=kechmara_db;Username=postgres;Password=VOTRE_MOT_DE_PASSE"
```

### 2. Lancer le Backend

```powershell
cd backend
dotnet run
```

✅ API disponible sur **http://localhost:5050**  
✅ Swagger sur **http://localhost:5050/swagger**  

> La base de données est **créée automatiquement** au démarrage  
> Le compte admin est **créé automatiquement** au démarrage

### 3. Lancer le Frontend

```powershell
cd frontend
npm install
npm run dev
```

✅ App disponible sur **http://localhost:5173**

---

## 🔑 Connexion Admin

| Champ    | Valeur               |
|----------|----------------------|
| URL      | http://localhost:5173/admin |
| Email    | admin@kechmara.com   |
| Password | Admin@123456         |

---

## ✅ Fonctionnalités disponibles

### 🛍️ Boutique (utilisateurs)
| Fonctionnalité | Status |
|----------------|--------|
| Page d'accueil avec produits en vedette | ✅ |
| Shop avec filtres (catégorie, prix, genre, marque) | ✅ |
| Page produit détaillée | ✅ |
| Panier (invité + connecté) | ✅ |
| Checkout sans compte (commande invité) | ✅ |
| Checkout connecté (panier serveur) | ✅ |
| Codes de réduction | ✅ |
| Mes commandes | ✅ |
| Suivi commande invité (/track-order) | ✅ |
| Liste de souhaits | ✅ |
| Inscription / Connexion | ✅ |

### ⚙️ Admin (/admin)
| Fonctionnalité | Status |
|----------------|--------|
| Dashboard (stats + graphiques + commandes récentes) | ✅ |
| Gestion produits (CRUD, images, variantes) | ✅ |
| Gestion commandes (statuts, paiement, tracking) | ✅ |
| Gestion utilisateurs (créer admins, modifier rôles) | ✅ |
| Alertes stock faible + édition inline | ✅ |
| Gestion catégories (CRUD) | ✅ |
| Gestion coupons (CRUD, toggle actif) | ✅ |

---

## 🗂️ Structure

```
kechmara/
├── SETUP.md
├── frontend/           ← React 18 + Vite + TypeScript
│   ├── src/
│   │   ├── pages/      ← Pages principales + admin
│   │   ├── components/ ← UI, layout, produits
│   │   ├── services/   ← Appels API
│   │   ├── store/      ← Zustand (auth, cart, wishlist)
│   │   └── types/      ← TypeScript types
│   └── .env            ← VITE_API_URL=http://localhost:5050/api
└── backend/            ← .NET 8 REST API
    ├── Controllers/    ← Auth, Products, Cart, Orders, Admin
    ├── Services/       ← Business logic
    ├── Entities/       ← EF Core entities
    └── appsettings.Development.json  ← DB config + port 5050
```

---

## 🔧 Routes API principales

### Public
- `GET /api/products` — Liste produits avec filtres
- `GET /api/products/featured` — Produits en vedette
- `GET /api/categories` — Toutes les catégories
- `POST /api/auth/register` — Inscription
- `POST /api/auth/login` — Connexion
- `POST /api/orders/guest` — Commande invité
- `GET /api/orders/guest/{id}?email=...` — Suivi commande invité

### Authentifié
- `GET /api/cart` — Voir le panier
- `POST /api/cart/items` — Ajouter au panier
- `POST /api/orders` — Passer commande
- `GET /api/orders` — Mes commandes

### Admin
- `GET /api/admin/dashboard` — Stats complètes
- `GET /api/admin/users` — Liste utilisateurs
- `GET /api/admin/orders` — Toutes les commandes
- `PATCH /api/admin/orders/{id}/status` — Mettre à jour statut
- `GET /api/admin/coupons` — Coupons
- `GET /api/admin/categories` — Catégories (admin)
- `GET /api/admin/inventory/low-stock` — Alertes stock
