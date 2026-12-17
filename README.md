<div align="center">

# KECHMARA

**Boutique en ligne full-stack de vêtements et accessoires, avec panier, commandes, codes promo et espace d’administration**

[![Site en ligne](https://img.shields.io/badge/demo-kechmara.vercel.app-000?style=for-the-badge&logo=vercel&logoColor=white)](https://kechmara.vercel.app/)

![ASP.NET Core](https://img.shields.io/badge/ASP.NET_Core-8-512BD4?logo=dotnet&logoColor=white)
![EF Core](https://img.shields.io/badge/EF_Core-8-512BD4?logo=dotnet&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)

<br>

<img src="docs/screenshots/accueil.jpg" alt="Page d’accueil de la boutique Kechmara" width="100%">

</div>

---

## Sommaire

- [Présentation](#présentation)
- [Aperçu](#aperçu)
- [Fonctionnalités](#fonctionnalités)
- [Stack technique](#stack-technique)
- [Installation](#installation)
- [Configuration](#configuration)
- [API](#api)
- [Structure du projet](#structure-du-projet)
- [Auteur](#auteur)

---

## Présentation

Kechmara couvre tout le parcours d’une boutique de mode : navigation par catégories, fiche produit, panier invité ou connecté, commande avec ou sans compte, suivi de commande et tableau de bord administrateur. Les prix sont affichés en dirhams (MAD).

---

## Aperçu

L’accueil provient du site en ligne. Les autres captures ont été prises sur une instance locale avec les données de démonstration : les photos des produits, hébergées sur Unsplash, n’étaient pas accessibles depuis l’environnement de capture et sont remplacées par des fonds neutres.

| Boutique et filtres | Fiche produit |
| :---: | :---: |
| <img src="docs/screenshots/boutique.jpg" alt="Catalogue avec filtres" width="100%"> | <img src="docs/screenshots/fiche-produit.jpg" alt="Fiche d’un produit" width="100%"> |
| **Connexion** | **Admin : produits** |
| <img src="docs/screenshots/connexion.jpg" alt="Page de connexion" width="100%"> | <img src="docs/screenshots/admin-produits.jpg" alt="Gestion des produits" width="100%"> |
| **Admin : stock** | **Admin : codes promo** |
| <img src="docs/screenshots/admin-stock.jpg" alt="Gestion du stock" width="100%"> | <img src="docs/screenshots/admin-coupons.jpg" alt="Gestion des coupons" width="100%"> |

---

## Fonctionnalités

### Boutique

- Méga-menu animé par genre et sous-catégories.
- Filtres : catégorie, genre, prix, matière, disponibilité ; tri et recherche plein texte.
- Fiche produit avec galerie, variantes, notes et avis clients.
- Liste de souhaits.
- Panier persistant pour les invités (`localStorage`) et les clients connectés (serveur).
- Codes promo (par exemple `WELCOME30`).
- Commande sans compte, historique des commandes et suivi par numéro.
- Thème sombre ou clair et design responsive.

### Administration

- Tableau de bord : chiffre d’affaires sur 12 mois, meilleures ventes, commandes récentes, alertes de stock.
- Produits : création, modification, import en lot et envoi d’images.
- Catégories, commandes (statut, paiement, numéro de suivi), utilisateurs et rôles.
- Stock modifiable directement dans le tableau, avec seuil d’alerte.
- Codes promo : remise, nombre d’utilisations, date d’expiration, activation.

---

## Stack technique

| Couche | Outils |
| --- | --- |
| Backend | ASP.NET Core 8, Entity Framework Core 8 (Npgsql), JWT, BCrypt, FluentValidation, AutoMapper, Serilog, Swagger, Stripe.net, health checks |
| Base de données | PostgreSQL 16 |
| Frontend | React 18, TypeScript 5, Vite 5, Zustand, TanStack Query 5, Axios, Framer Motion, Tailwind CSS 3 |
| Infrastructure | Docker, Docker Compose, Nginx, images publiées sur Docker Hub, frontend sur Vercel |

---

## Installation

### Avec Docker (recommandé)

**Prérequis :** Docker Desktop.

```bash
git clone https://github.com/JENNAH-IMAD/kechmara.git
cd kechmara
cp .env.example .env
docker compose up --build -d
```

Au premier démarrage, la base est créée et les données de démonstration sont insérées.

| Service | URL |
| --- | --- |
| Boutique | http://localhost:3000 |
| API et Swagger | http://localhost:5050/swagger |
| PostgreSQL | localhost:5432 |

Commandes utiles :

```bash
docker compose logs -f      # suivre les journaux
docker compose down         # arrêter en conservant les données
docker compose down -v      # arrêter et supprimer la base
```

### Sans Docker

**Prérequis :** .NET 8 SDK, Node.js 18 ou plus récent, PostgreSQL 14 ou plus récent.

1. Renseignez la connexion PostgreSQL dans `backend/appsettings.Development.json`.
2. Lancez l’API. La base `kechmara_db` et les données de démonstration sont créées au démarrage, sans migration à appliquer.

   ```bash
   cd backend
   dotnet run
   ```

   L’API écoute sur **http://localhost:5050** (Swagger sur `/swagger`).

3. Lancez le frontend dans un autre terminal :

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

   La boutique est disponible sur **http://localhost:5173**. L’URL de l’API se règle avec `VITE_API_URL` (par défaut `http://localhost:5050/api`).

### Compte de démonstration

| Rôle | Email | Mot de passe |
| --- | --- | --- |
| Administrateur | `admin@kechmara.com` | `Admin@123456` |

Changez ce mot de passe avant tout déploiement public.

---

## Configuration

### Docker : fichier `.env`

```env
POSTGRES_PASSWORD=votre_mot_de_passe
JWT_KEY=cle_secrete_d_au_moins_32_caracteres
STRIPE_SECRET_KEY=sk_test_...
```

### Backend : `appsettings.Development.json`

| Clé | Rôle |
| --- | --- |
| `ConnectionStrings:DefaultConnection` | Connexion PostgreSQL |
| `Jwt:Key`, `Jwt:Issuer`, `Jwt:Audience`, `Jwt:ExpiryMinutes` | Signature et durée des jetons |
| `Stripe:SecretKey` | Paiement Stripe (facultatif) |
| `Cors:AllowedOrigins` | Origines autorisées (`http://localhost:5173`, `http://localhost:3000`) |

---

## API

La documentation complète est disponible sur `/swagger` une fois l’API lancée.

| Méthode | Route | Rôle |
| --- | --- | --- |
| POST | `/api/auth/register` | Inscription |
| POST | `/api/auth/login` | Connexion |
| POST | `/api/auth/refresh` | Renouvellement du jeton |
| GET | `/api/products` | Catalogue avec filtres et pagination |
| GET | `/api/products/{id}` | Détail d’un produit |
| GET | `/api/categories` | Catégories |
| GET / POST | `/api/cart`, `/api/cart/items` | Panier |
| POST | `/api/orders` | Commande d’un client connecté |
| POST | `/api/orders/guest` | Commande sans compte |
| GET | `/api/orders` | Historique des commandes |
| GET | `/api/admin/dashboard` | Statistiques du tableau de bord |

---

## Structure du projet

```text
kechmara/
├── docker-compose.yml       # PostgreSQL + API + frontend
├── .env.example
├── backend/                 # API ASP.NET Core 8
│   ├── Controllers/         # Auth, produits, catégories, panier, commandes, paiements, admin
│   ├── Data/                # DbContext et données de démonstration
│   ├── DTOs/  Entities/  Validators/
│   ├── Services/  Repositories/
│   ├── Helpers/  Middleware/
│   └── Dockerfile
├── frontend/                # React + TypeScript
│   ├── src/
│   │   ├── pages/           # Boutique et pages admin
│   │   ├── components/
│   │   ├── store/           # Zustand
│   │   ├── services/        # Axios
│   │   └── hooks/           # TanStack Query
│   ├── nginx.conf
│   └── Dockerfile
└── docs/screenshots/        # Captures du README
```

---

## Auteur

**Imad Jennah** · [GitHub](https://github.com/JENNAH-IMAD) · [LinkedIn](https://www.linkedin.com/in/imad-jennah/)
