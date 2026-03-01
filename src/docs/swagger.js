const swaggerUi = require('swagger-ui-express');

const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'LifeLens AR First Aid API',
    version: '1.0.0',
    description: 'Production-ready backend APIs for emergency response and community platform.',
  },
  servers: [{ url: '/api/v1' }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  paths: {
    '/health/live': { get: { summary: 'Liveness probe', responses: { 200: { description: 'OK' } } } },
    '/health/ready': { get: { summary: 'Readiness probe', responses: { 200: { description: 'Ready' } } } },
  },
};

const setupSwagger = (app) => {
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));
};

module.exports = { setupSwagger, openApiSpec };
