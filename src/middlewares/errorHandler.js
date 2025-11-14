/**
 * Middleware de gestion centralisée des erreurs pour Fastify
 * Capture toutes les erreurs et les formate de manière cohérente
 */
const errorHandler = (error, request, reply) => {
  console.error('Erreur:', error);

  // Erreur de validation Fastify
  if (error.validation) {
    return reply.code(400).send({
      error: 'Erreur de validation',
      details: error.validation,
    });
  }

  // Erreur JWT
  if (error.name === 'JsonWebTokenError') {
    return reply.code(403).send({ error: 'Token invalide' });
  }

  if (error.name === 'TokenExpiredError') {
    return reply.code(403).send({ error: 'Token expiré' });
  }

  // Erreur de base de données
  if (error.code === '23505') { // Violation de contrainte unique PostgreSQL
    return reply.code(409).send({ error: 'Cette ressource existe déjà' });
  }

  if (error.code === '23503') { // Violation de clé étrangère
    return reply.code(400).send({ error: 'Référence invalide' });
  }

  // Erreur par défaut
  const statusCode = error.statusCode || error.status || 500;
  const message = process.env.NODE_ENV === 'production' 
    ? 'Erreur serveur' 
    : error.message;

  reply.code(statusCode).send({
    error: message,
    ...(process.env.NODE_ENV !== 'production' && { stack: error.stack }),
  });
};

module.exports = errorHandler;

