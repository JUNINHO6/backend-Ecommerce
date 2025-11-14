const fp = require('fastify-plugin');
const OrderController = require('../controllers/OrderController');
const { authenticateToken, requireAdmin } = require('../middlewares/auth');
const { adaptController } = require('../utils/controllerAdapter');

async function orderRoutes(fastify, options) {
  /**
   * @swagger
   * tags:
   *   name: Orders
   *   description: Gestion des commandes
   */

  fastify.post('/', {
    preHandler: authenticateToken,
    schema: {
      tags: ['Orders'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['shipping_address'],
        properties: {
          shipping_address: { type: 'string' },
        },
      },
    },
    handler: adaptController(OrderController.create),
  });

  fastify.get('/', {
    preHandler: authenticateToken,
    schema: {
      tags: ['Orders'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          limit: { type: 'integer' },
          offset: { type: 'integer' },
        },
      },
    },
    handler: adaptController(OrderController.getMyOrders),
  });

  fastify.get('/all', {
    preHandler: [authenticateToken, requireAdmin],
    schema: {
      tags: ['Orders'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          limit: { type: 'integer' },
          offset: { type: 'integer' },
        },
      },
    },
    handler: adaptController(OrderController.getAll),
  });

  fastify.put('/:id/status', {
    preHandler: [authenticateToken, requireAdmin],
    schema: {
      tags: ['Orders'],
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
        required: ['status'],
        properties: {
          status: {
            type: 'string',
            enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'],
          },
        },
      },
    },
    handler: adaptController(OrderController.updateStatus),
  });
}

module.exports = fp(orderRoutes);

