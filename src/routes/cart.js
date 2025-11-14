const fp = require('fastify-plugin');
const CartController = require('../controllers/CartController');
const { authenticateToken } = require('../middlewares/auth');
const { adaptController } = require('../utils/controllerAdapter');

async function cartRoutes(fastify, options) {
  /**
   * @swagger
   * tags:
   *   name: Cart
   *   description: Gestion du panier
   */

  fastify.get('/', {
    preHandler: authenticateToken,
    schema: {
      tags: ['Cart'],
      security: [{ bearerAuth: [] }],
    },
    handler: adaptController(CartController.getCart),
  });

  fastify.post('/', {
    preHandler: authenticateToken,
    schema: {
      tags: ['Cart'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['product_id', 'quantity'],
        properties: {
          product_id: { type: 'integer' },
          quantity: { type: 'integer', minimum: 1 },
        },
      },
    },
    handler: adaptController(CartController.addItem),
  });

  fastify.put('/:productId', {
    preHandler: authenticateToken,
    schema: {
      tags: ['Cart'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          productId: { type: 'integer' },
        },
        required: ['productId'],
      },
      body: {
        type: 'object',
        required: ['quantity'],
        properties: {
          quantity: { type: 'integer', minimum: 1 },
        },
      },
    },
    handler: adaptController(CartController.updateItem),
  });

  fastify.delete('/:productId', {
    preHandler: authenticateToken,
    schema: {
      tags: ['Cart'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          productId: { type: 'integer' },
        },
        required: ['productId'],
      },
    },
    handler: adaptController(CartController.removeItem),
  });
}

module.exports = fp(cartRoutes);

