const fp = require('fastify-plugin');
const AuthController = require('../controllers/AuthController');
const { authLimiter } = require('../middlewares/rateLimiter');
const { adaptController } = require('../utils/controllerAdapter');

async function authRoutes(fastify, options) {
  // Enregistrer le rate limiter pour l'authentification
  await fastify.register(authLimiter);

  /**
   * @swagger
   * tags:
   *   name: Authentication
   *   description: Endpoints d'authentification
   */

  fastify.post('/register', {
    schema: {
      tags: ['Authentication'],
      body: {
        type: 'object',
        required: ['email', 'password', 'first_name', 'last_name'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string', minLength: 6 },
          first_name: { type: 'string' },
          last_name: { type: 'string' },
        },
      },
    },
    handler: adaptController(AuthController.register),
  });

  fastify.post('/login', {
    schema: {
      tags: ['Authentication'],
      body: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string' },
        },
      },
    },
    handler: adaptController(AuthController.login),
  });

  fastify.post('/refresh', {
    schema: {
      tags: ['Authentication'],
      body: {
        type: 'object',
        required: ['refreshToken'],
        properties: {
          refreshToken: { type: 'string' },
        },
      },
    },
    handler: adaptController(AuthController.refresh),
  });
}

module.exports = fp(authRoutes);

