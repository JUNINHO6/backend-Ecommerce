require('dotenv').config();

const { connectMongoDB } = require('./config/database');
const { swaggerSetup } = require('./config/swagger');
const errorHandler = require('./middlewares/errorHandler');

// Routes
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');
const cartRoutes = require('./routes/cart');
const userRoutes = require('./routes/users');

const PORT = process.env.PORT || 3000;

// Enregistrement des plugins Fastify
async function buildApp() {
  const fastify = require('fastify')({ logger: true });

  // CORS
  await fastify.register(require('@fastify/cors'), {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true,
  });

  // Helmet (sécurité)
  await fastify.register(require('@fastify/helmet'));

  // Rate limiting général
  await fastify.register(require('@fastify/rate-limit'), {
    max: 100,
    timeWindow: '15 minutes',
    errorResponseBuilder: (request, context) => {
      return {
        error: 'Trop de requêtes depuis cette IP, veuillez réessayer plus tard.',
        retryAfter: Math.round(context.ttl / 1000),
      };
    },
  });

  // Routes (enregistrer avant Swagger pour éviter les conflits)
  await fastify.register(authRoutes, { prefix: '/api/auth' });
  await fastify.register(productRoutes, { prefix: '/api/products' });
  await fastify.register(orderRoutes, { prefix: '/api/orders' });
  await fastify.register(cartRoutes, { prefix: '/api/cart' });
  await fastify.register(userRoutes, { prefix: '/api/users' });

  // Configuration Swagger (après les routes)
  await swaggerSetup(fastify);

  // Route de santé
  fastify.get('/health', async (request, reply) => {
    return { status: 'OK', timestamp: new Date().toISOString() };
  });

  // Gestion des erreurs
  fastify.setErrorHandler(errorHandler);

  return fastify;
}

// Démarrage du serveur
const startServer = async () => {
  try {
    // Connexion à MongoDB (optionnel, ne fait pas crasher le serveur)
    await connectMongoDB();
    
    const app = await buildApp();
    
    // Démarrage du serveur Fastify
    await app.listen({ port: PORT, host: '0.0.0.0' });
    console.log(`🚀 Serveur démarré sur le port ${PORT}`);
    console.log(`📚 Documentation Swagger: http://localhost:${PORT}/api-docs`);
  } catch (error) {
    console.error('❌ Erreur au démarrage:', error);
    console.error('Stack:', error.stack);
    process.exit(1);
  }
};

startServer();

module.exports = buildApp;

