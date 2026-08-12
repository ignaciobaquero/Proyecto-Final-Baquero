# Adoptme API - Entrega Final (Coderhouse)

Proyecto backend de adopción de mascotas desarrollado con **Node.js**, **Express** y **MongoDB (Mongoose)**.
Este repositorio corresponde a la **Entrega Final** del curso, que incluye:

- Documentación con **Swagger** del módulo de Users.
- Tests funcionales para todos los endpoints de `adoption.router.js`.
- **Dockerización** completa del proyecto y publicación de la imagen en Docker Hub.

## Imagen en Docker Hub

🔗 **Docker Hub:** https://hub.docker.com/r/ignabaquero/adoptme-baquero

## Tecnologías utilizadas

- Node.js + Express
- MongoDB Atlas + Mongoose
- JSON Web Tokens (JWT) y Bcrypt para autenticación
- Swagger (swagger-jsdoc + swagger-ui-express) para documentación
- Mocha + Chai + Supertest para tests funcionales
- Docker

## Estructura del proyecto

```
src/
  app.js                 # Punto de entrada de la app Express
  controllers/            # Lógica de cada módulo (users, pets, adoptions, sessions, mocks)
  routes/                 # Definición de rutas + documentación Swagger
  dao/                     # Acceso a datos (modelos de Mongoose)
  repository/              # Patrón Repository sobre los DAO
  services/                # Inyección de dependencias de los repositorios
  dto/                     # Data Transfer Objects
  docs/                    # Configuración de Swagger y schemas
  utils/                   # Utilidades (hash de passwords, uploader de imágenes)
test/
  functional/              # Tests funcionales (adoption.router.js)
Dockerfile
.dockerignore
```

## Variables de entorno

Copiar `.env.example` a `.env` y completar los valores:

| Variable | Descripción |
|---|---|
| `MONGO_URL` | URI de conexión a MongoDB Atlas usada por la aplicación |
| `TEST_MONGO_URL` | (Opcional) URI de una base de datos de Atlas dedicada para correr los tests, sin afectar los datos reales |
| `PORT` | Puerto donde escucha el servidor (por defecto `8080`) |

## Instalación y ejecución local (sin Docker)

```bash
npm install
npm run dev
```

La API quedará disponible en `http://localhost:8080`.

## Documentación de la API (Swagger)

Con el servidor corriendo, la documentación interactiva del módulo **Users** está disponible en:

```
http://localhost:8080/api-docs
```

## Tests funcionales

Se desarrollaron tests funcionales con **Mocha + Chai + Supertest** que cubren todos los endpoints de `src/routes/adoption.router.js`:

- `GET /api/adoptions` (con y sin adopciones cargadas)
- `GET /api/adoptions/:aid` (adopción existente y adopción inexistente → 404)
- `POST /api/adoptions/:uid/:pid` (adopción exitosa, usuario inexistente → 404, mascota inexistente → 404, mascota ya adoptada → 400)

Para correrlos, es necesario tener configurada la variable `MONGO_URL` (o `TEST_MONGO_URL`) apuntando a una base de MongoDB Atlas, **preferentemente una base de datos de test**, ya que los tests limpian las colecciones `Users`, `Pets` y `Adoptions` antes de cada caso:

```bash
npm test
```

## Dockerización

### Construir la imagen localmente

Desde la raíz del proyecto:

```bash
docker build -t ignabaquero/adoptme-baquero:latest .
```

### Ejecutar el contenedor

La app necesita la variable `MONGO_URL` para conectarse a MongoDB Atlas. Se puede pasar de dos formas:

**Opción 1: usando un archivo `.env`**

```bash
docker run -d --name adoptme -p 8080:8080 --env-file .env ignabaquero/adoptme-baquero:latest
```

**Opción 2: pasando la variable directamente**

```bash
docker run -d --name adoptme -p 8080:8080 -e MONGO_URL="mongodb+srv://usuario:password@cluster.mongodb.net/adoptme" ignabaquero/adoptme-baquero:latest
```

Una vez levantado el contenedor, la API estará disponible en `http://localhost:8080` y la documentación Swagger en `http://localhost:8080/api-docs`.

### Subir la imagen a Docker Hub

```bash
docker login
docker build -t ignabaquero/adoptme-baquero:latest .
docker push ignabaquero/adoptme-baquero:latest
```

### Descargar y usar la imagen ya publicada

Cualquier persona puede correr el proyecto sin clonar el repositorio ni instalar dependencias, simplemente con:

```bash
docker pull ignabaquero/adoptme-baquero:latest
docker run -d --name adoptme -p 8080:8080 -e MONGO_URL="<tu_uri_de_mongo_atlas>" ignabaquero/adoptme-baquero:latest
```

## Endpoints principales

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/users` | Lista todos los usuarios |
| GET | `/api/users/:uid` | Obtiene un usuario por ID |
| PUT | `/api/users/:uid` | Actualiza un usuario |
| DELETE | `/api/users/:uid` | Elimina un usuario |
| GET | `/api/pets` | Lista todas las mascotas |
| POST | `/api/pets` | Crea una mascota |
| PUT | `/api/pets/:pid` | Actualiza una mascota |
| DELETE | `/api/pets/:pid` | Elimina una mascota |
| GET | `/api/adoptions` | Lista todas las adopciones |
| GET | `/api/adoptions/:aid` | Obtiene una adopción por ID |
| POST | `/api/adoptions/:uid/:pid` | Adopta una mascota |
| POST | `/api/sessions/register` | Registra un usuario |
| POST | `/api/sessions/login` | Login de usuario |

## Autor

Ignacio Baquero - Proyecto Backend, Coderhouse
