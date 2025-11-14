const swaggerConfig = {
  swagger: {
    info: {
      title: 'E-Commerce API',
      description: 'API complète pour une plateforme e-commerce avec authentification JWT, gestion des produits, commandes et panier',
      version: '1.0.0',
      contact: {
        name: 'Support API',
        email: 'support@ecommerce.com',
      },
    },
    host: `localhost:${process.env.PORT || 3000}`,
    schemes: ['http'],
    consumes: ['application/json'],
    produces: ['application/json'],
    securityDefinitions: {
      bearerAuth: {
        type: 'apiKey',
        name: 'Authorization',
        in: 'header',
        description: 'JWT token. Format: Bearer {token}',
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
};

const swaggerUiConfig = {
  routePrefix: '/api-docs',
  uiConfig: {
    docExpansion: 'list',
    deepLinking: false,
  },
  staticCSP: true,
  transformStaticCSP: (header) => header,
  transformSpecification: (swaggerObject, request, reply) => {
    return swaggerObject;
  },
  transformSpecificationClone: true,
};

const swaggerSetup = async (fastify) => {
  await fastify.register(require('@fastify/swagger'), swaggerConfig);
  await fastify.register(require('@fastify/swagger-ui'), swaggerUiConfig);
  console.log(`📚 Swagger disponible sur http://localhost:${process.env.PORT || 3000}/api-docs`);
};

module.exports = { swaggerSetup };

