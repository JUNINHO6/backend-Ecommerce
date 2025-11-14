/**
 * Adaptateur pour convertir les contrôleurs Express vers Fastify
 * Convertit req/res/next vers request/reply
 */
function adaptController(controllerMethod) {
  return async (request, reply) => {
    // Créer des objets compatibles Express
    const req = {
      ...request,
      params: request.params || {},
      query: request.query || {},
      body: request.body || {},
      user: request.user,
      headers: request.headers,
    };

    let responseSent = false;

    const res = {
      status: (code) => ({
        json: (data) => {
          if (!responseSent) {
            responseSent = true;
            return reply.code(code).send(data);
          }
        },
        send: (data) => {
          if (!responseSent) {
            responseSent = true;
            return reply.code(code).send(data);
          }
        },
      }),
      json: (data) => {
        if (!responseSent) {
          responseSent = true;
          return reply.send(data);
        }
      },
      send: (data) => {
        if (!responseSent) {
          responseSent = true;
          return reply.send(data);
        }
      },
    };

    const next = (error) => {
      if (error && !responseSent) {
        responseSent = true;
        reply.send(error);
      }
    };

    try {
      await controllerMethod(req, res, next);
    } catch (error) {
      if (!responseSent) {
        reply.send(error);
      }
    }
  };
}

module.exports = { adaptController };

