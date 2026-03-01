<div align="center">
  <h1>KECHMARA</h1>
  <p>Plateforme e-commerce full-stack — vêtements & accessoires</p>

  <p>
    <img src="https://img.shields.io/badge/ASP.NET_Core-8.0-512BD4?style=flat-square&logo=dotnet&logoColor=white" />
    <img src="https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black" />
    <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" />
    <img src="https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat-square&logo=postgresql&logoColor=white" />
    <img src="https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" />
  </p>
</div>

---

## Présentation

Kechmara est une boutique en ligne complète permettant la vente de vêtements et accessoires. Le projet couvre la totalité du parcours : de la navigation produit jusqu'à la gestion des commandes, en passant par l'authentification, le panier, les coupons et un tableau de bord administrateur.

**Côté client :** navigation par catégories, filtres avancés, panier invité/connecté, commande sans compte, suivi de commande, mode sombre/clair.

**Côté admin :** dashboard avec graphiques, gestion produits/commandes/utilisateurs/coupons, alertes stock faible, upload d'images.

---

## Stack technique

| | Technologies |
|---|---|
| **Backend** | ASP.NET Core 8 · Entity Framework Core 8 · PostgreSQL · JWT · Serilog · BCrypt · Swagger |
| **Frontend** | React 18 · TypeScript · Vite · Zustand · TanStack Query · Framer Motion · Tailwind CSS |
| **Infrastructure** | Docker · Docker Compose · Nginx |

---

## Prérequis

**Avec Docker** *(recommandé)* — [Docker Desktop](https://www.docker.com/products/docker-desktop/) uniquement.

**Sans Docker** — .NET 8 SDK · Node.js 20+ · PostgreSQL 14+

---

## Installation

### Docker

```bash
git clone <repo-url>
cd kechmara
cp .env.example .env
docker-compose up --build -d
```

La base de données est créée et les données initiales sont insérées automatiquement au premier démarrage.

| Service | URL |
|---------|-----|
| Application | http://localhost:3000 |
| API / Swagger | http://localhost:5050/swagger |
| PostgreSQL | localhost:5432 |

### Manuel

```bash
# Backend
cd backend
dotnet ef database update
dotnet run
# → http://localhost:5050

# Frontend (autre terminal)
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

---

## Configuration

### Variables Docker — fichier `.env`

```env
POSTGRES_PASSWORD=votre_mot_de_passe
JWT_KEY=votre_cle_secrete_minimum_32_caracteres
STRIPE_SECRET_KEY=sk_test_...
```

### Variables backend — `appsettings.Development.json`

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Database=kechmara_db;Username=postgres;Password=..."
  },
  "Jwt": {
    "Key": "...",
    "ExpiryMinutes": "60"
  }
}
```

---

## Accès par défaut

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| Administrateur | admin@kechmara.com | Admin@123456 |

---

## Fonctionnalités

### Boutique

- Méga-menu animé avec navigation par genre et sous-catégories
- Filtres produits : catégorie, prix, genre, matière, disponibilité, marque
- Recherche plein texte
- Fiche produit avec galerie, sélection de variantes et avis clients
- Liste de souhaits
- Panier persistant — invité (localStorage) et connecté (serveur)
- Application de codes promo
- Commande invité sans compte
- Historique des commandes et numéro de suivi
- Mode sombre / clair
- Design responsive

### Administration

- Dashboard : chiffre d'affaires sur 12 mois, top produits, commandes récentes, alertes stock
- Gestion des produits avec upload d'images
- Gestion des catégories
- Gestion des commandes : statut, paiement, numéro de suivi
- Gestion des utilisateurs et des rôles
- Gestion des codes promo
- Mise à jour du stock

---

## Structure du projet

```
kechmara/
├── docker-compose.yml
├── .env
├── backend/
│   ├── Dockerfile
│   ├── Controllers/
│   ├── Data/              # DbContext + migrations
│   ├── DTOs/
│   ├── Entities/
│   ├── Services/
│   ├── Helpers/
│   └── Middleware/
└── frontend/
    ├── Dockerfile
    ├── nginx.conf
    └── src/
        ├── components/
        ├── pages/
        ├── store/         # Zustand
        ├── services/      # Axios
        ├── hooks/         # TanStack Query
        └── types/
```

---

## API

Swagger disponible sur `/swagger` après démarrage.

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/auth/register` | Inscription |
| POST | `/api/auth/login` | Connexion |
| POST | `/api/auth/refresh` | Renouveler le token |
| GET | `/api/products` | Liste produits (filtres + pagination) |
| GET | `/api/products/{id}` | Détail produit |
| GET | `/api/categories` | Catégories |
| GET | `/api/cart` | Panier utilisateur |
| POST | `/api/cart/items` | Ajouter au panier |
| POST | `/api/orders` | Passer une commande |
| POST | `/api/orders/guest` | Commande invité |
| GET | `/api/orders` | Historique commandes |
| GET | `/api/admin/dashboard` | Tableau de bord admin |

---

## Commandes Docker utiles

```bash
docker-compose up --build -d   # Premier lancement
docker-compose up -d           # Relancer
docker-compose logs -f         # Voir les logs
docker-compose down            # Arrêter (conserve les données)
docker-compose down -v         # Arrêter et supprimer la base de données
```
