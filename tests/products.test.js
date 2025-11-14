const request = require('supertest');
const app = require('../src/server');
const { pgPool } = require('../src/config/database');
const jwt = require('jsonwebtoken');

describe('Products API', () => {
  let adminToken;
  let userToken;
  let productId;
  let adminId;
  let userId;

  beforeAll(async () => {
    // Créer un utilisateur admin pour les tests
    const adminResult = await pgPool.query(
      `INSERT INTO users (email, password_hash, first_name, last_name, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      ['admin@test.com', '$2a$10$dummy', 'Admin', 'Test', 'admin']
    );
    adminId = adminResult.rows[0].id;
    adminToken = jwt.sign({ userId: adminId }, process.env.JWT_SECRET || 'test-secret');

    // Créer un utilisateur normal
    const userResult = await pgPool.query(
      `INSERT INTO users (email, password_hash, first_name, last_name, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      ['user@test.com', '$2a$10$dummy', 'User', 'Test', 'user']
    );
    userId = userResult.rows[0].id;
    userToken = jwt.sign({ userId: userId }, process.env.JWT_SECRET || 'test-secret');
  });

  afterAll(async () => {
    await pgPool.query('DELETE FROM products WHERE id = $1', [productId]);
    await pgPool.query('DELETE FROM users WHERE id IN ($1, $2)', [adminId, userId]);
    await pgPool.end();
  });

  describe('GET /api/products', () => {
    it('devrait lister tous les produits (route publique)', async () => {
      const response = await request(app)
        .get('/api/products');

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('POST /api/products', () => {
    it('devrait créer un produit (admin uniquement)', async () => {
      const response = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Produit Test',
          description: 'Description du produit test',
          price: 29.99,
          stock: 100,
          category: 'Electronique',
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.name).toBe('Produit Test');
      productId = response.body.id;
    });

    it('devrait refuser la création par un utilisateur non-admin', async () => {
      const response = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          name: 'Produit Test 2',
          price: 19.99,
          stock: 50,
        });

      expect(response.status).toBe(403);
    });

    it('devrait refuser sans authentification', async () => {
      const response = await request(app)
        .post('/api/products')
        .send({
          name: 'Produit Test 3',
          price: 19.99,
          stock: 50,
        });

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/products/:id', () => {
    it('devrait obtenir les détails d\'un produit', async () => {
      const response = await request(app)
        .get(`/api/products/${productId}`);

      expect(response.status).toBe(200);
      expect(response.body.id).toBe(productId);
    });

    it('devrait retourner 404 pour un produit inexistant', async () => {
      const response = await request(app)
        .get('/api/products/99999');

      expect(response.status).toBe(404);
    });
  });

  describe('PUT /api/products/:id', () => {
    it('devrait mettre à jour un produit (admin uniquement)', async () => {
      const response = await request(app)
        .put(`/api/products/${productId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          price: 39.99,
          stock: 150,
        });

      expect(response.status).toBe(200);
      expect(response.body.price).toBe('39.99');
    });
  });

  describe('DELETE /api/products/:id', () => {
    it('devrait supprimer un produit (admin uniquement)', async () => {
      const response = await request(app)
        .delete(`/api/products/${productId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
    });
  });
});

