import { faker } from '@faker-js/faker';
import mongoose from 'mongoose';
import { createHash } from '../utils/index.js';

/**
 * Genera un usuario "mock" con el mismo formato que devolvería
 * una consulta a Mongo (incluye _id, __v, password encriptada, etc.)
 */
export const generateMockUser = async () => {
    const role = Math.random() < 0.5 ? 'user' : 'admin';
    const encryptedPassword = await createHash('coder123');

    return {
        _id: new mongoose.Types.ObjectId().toString(),
        first_name: faker.person.firstName(),
        last_name: faker.person.lastName(),
        email: faker.internet.email().toLowerCase(),
        password: encryptedPassword,
        role,
        pets: [],
        __v: 0
    };
};

/**
 * Genera un arreglo de "num" usuarios mock.
 */
export const generateMockUsers = async (num = 1) => {
    const users = [];
    for (let i = 0; i < num; i++) {
        users.push(await generateMockUser());
    }
    return users;
};

/**
 * Genera una mascota "mock" con el mismo formato que devolvería
 * una consulta a Mongo.
 */
export const generateMockPet = () => {
    return {
        _id: new mongoose.Types.ObjectId().toString(),
        name: faker.animal.dog(),
        specie: faker.animal.type(),
        birthDate: faker.date.birthdate().toISOString().split('T')[0],
        adopted: false,
        owner: null,
        image: '',
        __v: 0
    };
};

/**
 * Genera un arreglo de "num" mascotas mock.
 */
export const generateMockPets = (num = 1) => {
    const pets = [];
    for (let i = 0; i < num; i++) {
        pets.push(generateMockPet());
    }
    return pets;
};

export default {
    generateMockUser,
    generateMockUsers,
    generateMockPet,
    generateMockPets
};
