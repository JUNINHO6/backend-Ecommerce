/**
 * Middleware de validation des données pour Fastify
 * Fastify utilise JSON Schema pour la validation, donc cette fonction
 * est principalement utilisée pour les validations personnalisées
 */
const validate = async (request, reply) => {
  // Fastify valide automatiquement avec les schémas définis dans les routes
  // Cette fonction peut être utilisée pour des validations personnalisées supplémentaires
  // Pour l'instant, on laisse Fastify gérer la validation via les schémas
};

module.exports = validate;

