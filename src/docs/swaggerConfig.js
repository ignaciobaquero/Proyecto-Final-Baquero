import swaggerJSDoc from 'swagger-jsdoc';

const options = {
    definition: {
        openapi: '3.0.1',
        info: {
            title: 'Adoptme API',
            version: '1.0.0',
            description: 'Documentación de la API del proyecto Adoptme (Coderhouse - Entrega Final). Incluye el módulo de Users.'
        },
        servers: [
            {
                url: '/',
                description: 'Servidor actual'
            }
        ]
    },
    apis: ['./src/routes/*.router.js', './src/docs/schemas/*.yaml']
};

const swaggerSpec = swaggerJSDoc(options);

export default swaggerSpec;
