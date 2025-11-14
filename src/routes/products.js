const fp = require('fastify-plugin');
const ProductController = require('../controllers/ProductController');
const { authenticateToken, requireAdmin } = require('../middlewares/auth');
const { adaptController } = require('../utils/controllerAdapter');

async function productRoutes(fastify, options) {
  /**
   * @swagger
   * tags:
   *   name: Products
   *   description: Gestion des produits
   */

  fastify.get('/', {
    schema: {
      tags: ['Products'],
      querystring: {
        type: 'object',
        properties: {
          category: { type: 'string' },
          minPrice: { type: 'number' },
          maxPrice: { type: 'number' },
          search: { type: 'string' },
        },
      },
    },
    handler: adaptController(ProductController.getAll),
  });

  fastify.get('/:id', {
    schema: {
      tags: ['Products'],
      params: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
        },
        required: ['id'],
      },
    },
    handler: adaptController(ProductController.getById),
  });

  fastify.post('/', {
    preHandler: [authenticateToken, requireAdmin],
    schema: {
      tags: ['Products'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['name', 'price', 'stock'],
        properties: {
          name: { type: 'string' },
          price: { type: 'number', minimum: 0 },
          stock: { type: 'integer', minimum: 0 },
          category: { type: 'string' },
          description: { type: 'string' },
          image_url: { type: 'string', format: 'uri' },
        },
      },
    },
    handler: adaptController(ProductController.create),
  });

  fastify.put('/:id', {
    preHandler: [authenticateToken, requireAdmin],
    schema: {
      tags: ['Products'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
        },
        required: ['id'],
      },
      body: {
        type: 'object',
        properties: {
          price: { type: 'number', minimum: 0 },
          stock: { type: 'integer', minimum: 0 },
        },
      },
    },
    handler: adaptController(ProductController.update),
  });

  fastify.delete('/:id', {
    preHandler: [authenticateToken, requireAdmin],
    schema: {
      tags: ['Products'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
        },
        required: ['id'],
      },
    },
    handler: adaptController(ProductController.delete),
  });
}

module.exports = fp(productRoutes);

