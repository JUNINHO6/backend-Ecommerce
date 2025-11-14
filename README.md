# E-Commerce Backend API

Backend complet pour une plateforme e-commerce développé avec Express.js, PostgreSQL et MongoDB.

## 🚀 Fonctionnalités

- **Authentification JWT complète** : Inscription, connexion, refresh token
- **Gestion des produits** : CRUD complet avec filtres et recherche
- **Gestion du panier** : Ajout, modification, suppression d'articles
- **Gestion des commandes** : Création depuis le panier, suivi des statuts
- **Gestion des utilisateurs** : Profil utilisateur, liste (admin)
- **Logs d'activité** : Enregistrement dans MongoDB
- **Sécurité renforcée** : Rate limiting, CORS, validation, hashage des mots de passe
- **Documentation Swagger** : API complètement documentée

## 📋 Prérequis

- Node.js (v16 ou supérieur)
- PostgreSQL (v12 ou supérieur)
- MongoDB (v5 ou supérieur)
- npm ou yarn

## 🔧 Installation

1. **Cloner le repository**
```bash
git clone <url-du-repo>
cd ecommerce-backend
```

2. **Installer les dépendances**
```bash
npm install
```

3. **Configurer les variables d'environnement**
```bash
cp .env.example .env
```

Éditez le fichier `.env` avec vos configurations :
```env
PORT=3000
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=ecommerce_db
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB=ecommerce_logs
JWT_SECRET=your-super-secret-jwt-key
```

4. **Créer la base de données PostgreSQL**
```bash
createdb ecommerce_db
```

5. **Exécuter le schéma SQL**
```bash
psql ecommerce_db < database/schema.sql
```

6. **Démarrer MongoDB**
```bash
mongod
```

## 🏃 Démarrage

**Mode développement (avec nodemon)**
```bash
npm run dev
```

**Mode production**
```bash
npm start
```

Le serveur sera accessible sur `http://localhost:3000`

## 📚 Documentation API

Une fois le serveur démarré, accédez à la documentation Swagger interactive :
```
http://localhost:3000/api-docs
```

## 🧪 Tests

```bash
npm test
```

## 📁 Structure du projet

```
ecommerce-backend/
├── src/
│   ├── config/          # Configuration (DB, Swagger)
│   ├── controllers/     # Controllers (Auth, Product, Order, Cart, User)
│   ├── middlewares/     # Middlewares (auth, validation, errorHandler, rateLimiter)
│   ├── models/          # Modèles (PostgreSQL + MongoDB)
│   ├── routes/          # Routes Express
│   ├── services/        # Services métier
│   └── server.js        # Point d'entrée
├── database/
│   └── schema.sql       # Schéma PostgreSQL
├── tests/               # Tests d'intégration
└── package.json
```

## 🔐 Sécurité

- **JWT** : Tokens d'accès (15 min) et refresh (7 jours)
- **Rate Limiting** : 100 req/15min général, 5 req/15min pour l'auth
- **CORS** : Configuration stricte des origines autorisées
- **Validation** : express-validator sur tous les endpoints
- **Hashage** : bcrypt avec salt rounds = 10
- **Helmet** : Protection des headers HTTP

## 👥 Rôles

- **user** : Utilisateur standard (par défaut)
- **admin** : Administrateur (gestion complète)

## 📝 Endpoints principaux

### Authentification
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion
- `POST /api/auth/refresh` - Rafraîchir le token

### Produits
- `GET /api/products` - Lister les produits
- `GET /api/products/:id` - Détails d'un produit
- `POST /api/products` - Créer un produit (admin)
- `PUT /api/products/:id` - Modifier un produit (admin)
- `DELETE /api/products/:id` - Supprimer un produit (admin)

### Panier
- `GET /api/cart` - Obtenir le panier
- `POST /api/cart` - Ajouter un article
- `PUT /api/cart/:productId` - Modifier la quantité
- `DELETE /api/cart/:productId` - Supprimer un article

### Commandes
- `POST /api/orders` - Créer une commande
- `GET /api/orders` - Mes commandes
- `GET /api/orders/all` - Toutes les commandes (admin)
- `PUT /api/orders/:id/status` - Mettre à jour le statut (admin)

### Utilisateurs
- `GET /api/users/me` - Mon profil
- `GET /api/users` - Liste des utilisateurs (admin)

## 🛠️ Technologies utilisées

- **Express.js** : Framework web
- **PostgreSQL** : Base de données relationnelle
- **MongoDB** : Base de données NoSQL pour les logs
- **JWT** : Authentification
- **Swagger** : Documentation API
- **Jest** : Tests
- **express-validator** : Validation
- **bcryptjs** : Hashage des mots de passe
- **helmet** : Sécurité HTTP
- **morgan** : Logging HTTP

## 📄 Licence

MIT

