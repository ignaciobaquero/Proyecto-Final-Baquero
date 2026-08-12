import { Router } from 'express';
import mocksController from '../controllers/mocks.controller.js';

const router = Router();

// GET /api/mocks/mockingpets -> genera mascotas de prueba (no se insertan en la BD)
router.get('/mockingpets', mocksController.mockingPets);

// GET /api/mocks/mockingusers -> genera 50 usuarios de prueba (no se insertan en la BD)
router.get('/mockingusers', mocksController.mockingUsers);

// POST /api/mocks/generateData -> genera e inserta usuarios y mascotas reales en la BD
router.post('/generateData', mocksController.generateData);

export default router;
