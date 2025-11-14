const request = require('supertest');
const app = require('../src/server');
const { pgPool } = require('../src/config/database');
const jwt = require('jsonwebtoken');

describe('Orders API', () => {
  let userToken;
  let adminToken;
  let userId;
  let adminId;
  let productId;
  let orderId;

  beforeAll(async () => {
    // Créer un utilisateur et un admin
    const userResult = await pgPool.query(
      `INSERT INTO users (email, password_hash, first_name, last_name, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      ['orderuser@test.com', '$2a$10$dummy', 'Order', 'User', 'user']
    );
    userId = userResult.rows[0].id;
    userToken = jwt.sign({ userId: userId }, process.env.JWT_SECRET || 'test-secret');

    const adminResult = await pgPool.query(
      `INSERT INTO users (email, password_hash, first_name, last_name, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      ['orderadmin@test.com', '$2a$10$dummy', 'Order', 'Admin', 'admin']
    );
    adminId = adminResult.rows[0].id;
    adminToken = jwt.sign({ userId: adminId }, process.env.JWT_SECRET || 'test-secret');

    // Créer un produit pour les tests
    const productResult = await pgPool.query(
      `INSERT INTO products (name, price, stock, category)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      ['Produit Commande', 19.99, 100, 'Test']
    );
    productId = productResult.rows[0].id;

    // Ajouter un produit au panier
    await pgPool.query(
      `INSERT INTO cart_items (user_id, product_id, quantity)
       VALUES ($1, $2, $3)`,
      [userId, productId, 2]
    );
  });

  afterAll(async () => {
    await pgPool.query('DELETE FROM order_items WHERE order_id = $1', [orderId]);
    await pgPool.query('DELETE FROM orders WHERE id = $1', [orderId]);
    await pgPool.query('DELETE FROM cart_items WHERE user_id = $1', [userId]);
    await pgPool.query('DELETE FROM products WHERE id = $1', [productId]);
    await pgPool.query('DELETE FROM users WHERE id IN ($1, $2)', [userId, adminId]);
    await pgPool.end();
  });

  describe('POST /api/orders', () => {
    it('devrait créer une commande depuis le panier', async () => {
      const response = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          shipping_address: '123 Rue Test, 75001 Paris',
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('total_amount');
      orderId = response.body.id;
    });

    it('devrait refuser sans authentification', async () => {
      const response = await request(app)
        .post('/api/orders')
        .send({
          shipping_address: '123 Rue Test',
        });

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/orders', () => {
    it('devrait lister les commandes de l\'utilisateur', async () => {
      const response = await request(app)
        .get('/api/orders')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('GET /api/orders/all', () => {
    it('devrait lister toutes les commandes (admin uniquement)', async () => {
      const response = await request(app)
        .get('/api/orders/all')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });

    it('devrait refuser l\'accès pour un utilisateur non-admin', async () => {
      const response = await request(app)
        .get('/api/orders/all')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(403);
    });
  });

  describe('PUT /api/orders/:id/status', () => {
    it('devrait mettre à jour le statut d\'une commande (admin uniquement)', async () => {
      const response = await request(app)
        .put(`/api/orders/${orderId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'confirmed',
        });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('confirmed');
    });
  });
});

