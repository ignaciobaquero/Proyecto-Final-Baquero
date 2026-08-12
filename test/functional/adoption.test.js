import mongoose from 'mongoose';
import dotenv from 'dotenv';
import supertest from 'supertest';
import { expect } from 'chai';

import app from '../../src/app.js';
import userModel from '../../src/dao/models/User.js';
import petModel from '../../src/dao/models/Pet.js';
import adoptionModel from '../../src/dao/models/Adoption.js';

dotenv.config();

const requester = supertest(app);


const MONGO_URL = process.env.TEST_MONGO_URL || process.env.MONGO_URL;

describe('Router de Adopciones (adoption.router.js) - tests funcionales', () => {

    before(async function () {
        this.timeout(20000);
        if (mongoose.connection.readyState === 0) {
            await mongoose.connect(MONGO_URL);
        }
    });

    after(async () => {
        await mongoose.connection.close();
    });

    beforeEach(async () => {
       
        await userModel.deleteMany({});
        await petModel.deleteMany({});
        await adoptionModel.deleteMany({});
    });

    const createTestUser = async (overrides = {}) => {
        return userModel.create({
            first_name: 'Test',
            last_name: 'User',
            email: `test_${Date.now()}_${Math.random()}@example.com`,
            password: '123456',
            ...overrides
        });
    };

    const createTestPet = async (overrides = {}) => {
        return petModel.create({
            name: 'Firulais',
            specie: 'Perro',
            birthDate: new Date('2020-01-01'),
            adopted: false,
            ...overrides
        });
    };

    describe('GET /api/adoptions', () => {
        it('debe devolver status 200 y un payload con array vacío si no hay adopciones', async () => {
            const { statusCode, body } = await requester.get('/api/adoptions');

            expect(statusCode).to.equal(200);
            expect(body.status).to.equal('success');
            expect(body.payload).to.be.an('array');
            expect(body.payload.length).to.equal(0);
        });

        it('debe devolver status 200 y el listado de adopciones existentes', async () => {
            const user = await createTestUser();
            const pet = await createTestPet();
            await adoptionModel.create({ owner: user._id, pet: pet._id });

            const { statusCode, body } = await requester.get('/api/adoptions');

            expect(statusCode).to.equal(200);
            expect(body.status).to.equal('success');
            expect(body.payload).to.be.an('array').with.lengthOf(1);
        });
    });

    describe('GET /api/adoptions/:aid', () => {
        it('debe devolver status 200 y la adopción solicitada cuando el id existe', async () => {
            const user = await createTestUser();
            const pet = await createTestPet();
            const adoption = await adoptionModel.create({ owner: user._id, pet: pet._id });

            const { statusCode, body } = await requester.get(`/api/adoptions/${adoption._id}`);

            expect(statusCode).to.equal(200);
            expect(body.status).to.equal('success');
            expect(body.payload._id.toString()).to.equal(adoption._id.toString());
        });

        it('debe devolver status 404 cuando el id no corresponde a ninguna adopción', async () => {
            const nonExistentId = new mongoose.Types.ObjectId();

            const { statusCode, body } = await requester.get(`/api/adoptions/${nonExistentId}`);

            expect(statusCode).to.equal(404);
            expect(body.status).to.equal('error');
            expect(body.error).to.equal('Adoption not found');
        });
    });

    describe('POST /api/adoptions/:uid/:pid', () => {
        it('debe adoptar la mascota correctamente cuando el usuario y la mascota existen y la mascota no fue adoptada', async () => {
            const user = await createTestUser();
            const pet = await createTestPet();

            const { statusCode, body } = await requester.post(`/api/adoptions/${user._id}/${pet._id}`);

            expect(statusCode).to.equal(200);
            expect(body.status).to.equal('success');
            expect(body.message).to.equal('Pet adopted');

            const updatedPet = await petModel.findById(pet._id);
            expect(updatedPet.adopted).to.equal(true);
            expect(updatedPet.owner.toString()).to.equal(user._id.toString());

            const updatedUser = await userModel.findById(user._id);
            expect(updatedUser.pets.map(p => p._id.toString())).to.include(pet._id.toString());

            const adoption = await adoptionModel.findOne({ owner: user._id, pet: pet._id });
            expect(adoption).to.not.equal(null);
        });

        it('debe devolver status 404 si el usuario no existe', async () => {
            const pet = await createTestPet();
            const nonExistentUserId = new mongoose.Types.ObjectId();

            const { statusCode, body } = await requester.post(`/api/adoptions/${nonExistentUserId}/${pet._id}`);

            expect(statusCode).to.equal(404);
            expect(body.status).to.equal('error');
            expect(body.error).to.equal('user Not found');
        });

        it('debe devolver status 404 si la mascota no existe', async () => {
            const user = await createTestUser();
            const nonExistentPetId = new mongoose.Types.ObjectId();

            const { statusCode, body } = await requester.post(`/api/adoptions/${user._id}/${nonExistentPetId}`);

            expect(statusCode).to.equal(404);
            expect(body.status).to.equal('error');
            expect(body.error).to.equal('Pet not found');
        });

        it('debe devolver status 400 si la mascota ya fue adoptada previamente', async () => {
            const owner = await createTestUser();
            const otherUser = await createTestUser();
            const pet = await createTestPet({ adopted: true, owner: owner._id });

            const { statusCode, body } = await requester.post(`/api/adoptions/${otherUser._id}/${pet._id}`);

            expect(statusCode).to.equal(400);
            expect(body.status).to.equal('error');
            expect(body.error).to.equal('Pet is already adopted');
        });
    });
});
