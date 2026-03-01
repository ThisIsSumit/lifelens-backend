const request = require('supertest');
const app = require('../src/app');

describe('Auth + Emergency flow', () => {
  it('should signup, login and create medical profile', async () => {
    const signup = await request(app).post('/api/v1/auth/signup').send({
      fullName: 'Flow User',
      email: 'flow@example.com',
      password: 'Password@123',
      role: 'user',
    });

    expect(signup.statusCode).toBe(201);
    expect(signup.body.success).toBe(true);

    const token = signup.body.data.tokens.accessToken;

    const profile = await request(app).put('/api/v1/medical-profile/me').set('Authorization', `Bearer ${token}`).send({
      bloodGroup: 'A+',
      allergies: ['dust'],
      medications: ['none'],
      conditions: ['none'],
      emergencyContacts: [{ name: 'Contact One', relation: 'Friend', phone: '+123456789' }],
    });

    expect(profile.statusCode).toBe(200);
    expect(profile.body.success).toBe(true);

    const emergency = await request(app).post('/api/v1/emergencies').set('Authorization', `Bearer ${token}`).send({
      type: 'cardiac',
      severity: 'high',
      lat: 12.9716,
      lng: 77.5946,
      address: 'Bangalore',
      notes: 'Chest pain',
    });

    expect(emergency.statusCode).toBe(201);
    expect(emergency.body.data.emergency.status).toBe('created');
  });
});
