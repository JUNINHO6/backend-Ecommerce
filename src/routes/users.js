const fp = require('fastify-plugin');
const UserController = require('../controllers/UserController');
const { authenticateToken, requireAdmin } = require('../middlewares/auth');
const { adaptController } = require('../utils/controllerAdapter');

async function userRoutes(fastify, options) {
  /**
   * @swagger
   * tags:
   *   name: Users
   *   description: Gestion des utilisateurs
   */

  fastify.get('/me', {
    preHandler: authenticateToken,
    schema: {
      tags: ['Users'],
      security: [{ bearerAuth: [] }],
    },
    handler: adaptController(UserController.getProfile),
  });

  fastify.get('/', {
    preHandler: [authenticateToken, requireAdmin],
    schema: {
      tags: ['Users'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          limit: { type: 'integer' },
          offset: { type: 'integer' },
        },
      },
    },
    handler: adaptController(UserController.getAll),
  });
}

module.exports = fp(userRoutes);

