const fp = require('fastify-plugin');

/**
 * Rate limiter strict pour les routes d'authentification
 * Limite à 5 tentatives par 15 minutes pour éviter les attaques par force brute
 */
const authLimiter = async (fastify) => {
  await fastify.register(require('@fastify/rate-limit'), {
    max: 5,
    timeWindow: '15 minutes',
    skipOnError: false,
    errorResponseBuilder: (request, context) => {
      return {
        error: 'Trop de tentatives de connexion, veuillez réessayer dans 15 minutes.',
        retryAfter: Math.round(context.ttl / 1000),
      };
    },
  });
};

// Rate limiter général (déjà configuré dans server.js)
const generalLimiter = null;

module.exports = {
  generalLimiter,
  authLimiter: fp(authLimiter),
};

