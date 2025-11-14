const jwt = require('jsonwebtoken');
const { pgPool } = require('../config/database');

/**
 * Middleware d'authentification JWT
 * Vérifie la présence et la validité du token dans les headers
 */
const authenticateToken = async (request, reply) => {
  try {
    const authHeader = request.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Format: "Bearer TOKEN"

    if (!token) {
      return reply.code(401).send({ error: 'Token d\'accès requis' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Vérifier que decoded est un objet avec userId
    if (typeof decoded === 'string' || !decoded.userId) {
      return reply.code(403).send({ error: 'Token invalide' });
    }
    
    // Vérifier que l'utilisateur existe toujours en base
    const result = await pgPool.query(
      'SELECT id, email, role FROM users WHERE id = $1',
      [decoded.userId]
    );

    if (result.rows.length === 0) {
      return reply.code(401).send({ error: 'Utilisateur non trouvé' });
    }

    request.user = result.rows[0];
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return reply.code(403).send({ error: 'Token invalide' });
    }
    if (error.name === 'TokenExpiredError') {
      return reply.code(403).send({ error: 'Token expiré' });
    }
    return reply.code(500).send({ error: 'Erreur d\'authentification' });
  }
};

/**
 * Middleware de vérification des rôles
 * Vérifie que l'utilisateur a le rôle requis (admin)
 */
const requireAdmin = async (request, reply) => {
  if (!request.user) {
    return reply.code(401).send({ error: 'Authentification requise' });
  }

  if (request.user.role !== 'admin') {
    return reply.code(403).send({ error: 'Accès refusé. Rôle admin requis.' });
  }
};

module.exports = {
  authenticateToken,
  requireAdmin,
};

