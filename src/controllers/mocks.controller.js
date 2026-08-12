import { usersService, petsService } from '../services/index.js';
import { generateMockPets, generateMockUsers } from '../mocks/mocking.js';
import PetDTO from '../dto/Pet.dto.js';
import { createHash } from '../utils/index.js';

/**
 * GET /api/mocks/mockingpets
 * Genera y devuelve mascotas "mock" (no se insertan en la base de datos).
 */
const mockingPets = async (req, res) => {
    const count = Number(req.query.count) || 100;
    const pets = generateMockPets(count);
    res.send({ status: 'success', payload: pets });
};

/**
 * GET /api/mocks/mockingusers
 * Genera y devuelve 50 usuarios "mock" con el formato de Mongo
 * (no se insertan en la base de datos).
 */
const mockingUsers = async (req, res) => {
    const count = Number(req.query.count) || 50;
    const users = await generateMockUsers(count);
    res.send({ status: 'success', payload: users });
};

/**
 * POST /api/mocks/generateData
 * Body: { "users": Number, "pets": Number }
 * Genera "users" usuarios y "pets" mascotas y los inserta
 * realmente en la base de datos.
 */
const generateData = async (req, res) => {
    const { users = 0, pets = 0 } = req.body;
    const usersCount = Number(users);
    const petsCount = Number(pets);

    if (isNaN(usersCount) || isNaN(petsCount) || usersCount < 0 || petsCount < 0) {
        return res.status(400).send({
            status: 'error',
            error: 'Los parámetros "users" y "pets" deben ser números mayores o iguales a 0'
        });
    }

    const insertedUsers = [];
    for (let i = 0; i < usersCount; i++) {
        const role = Math.random() < 0.5 ? 'user' : 'admin';
        const newUser = {
            first_name: 'Mock',
            last_name: `User${i}`,
            email: `mockuser${Date.now()}${i}@coder.com`,
            password: await createHash('coder123'),
            role,
            pets: []
        };
        const result = await usersService.create(newUser);
        insertedUsers.push(result);
    }

    const insertedPets = [];
    for (let i = 0; i < petsCount; i++) {
        const newPet = PetDTO.getPetInputFrom({
            name: `MockPet${i}`,
            specie: 'dog',
            birthDate: '2020-01-01'
        });
        const result = await petsService.create(newPet);
        insertedPets.push(result);
    }

    res.send({
        status: 'success',
        message: `Se generaron ${insertedUsers.length} usuarios y ${insertedPets.length} mascotas`,
        payload: {
            users: insertedUsers,
            pets: insertedPets
        }
    });
};

export default {
    mockingPets,
    mockingUsers,
    generateData
};
