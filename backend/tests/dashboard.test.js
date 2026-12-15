const request = require('supertest');
const app = require('../src/app');
const { connect, clearDatabase, closeDatabase, registerUser } = require('./setup');

beforeAll(connect);
afterEach(clearDatabase);
afterAll(closeDatabase);

describe('Dashboard API', () => {
  it('reports totals, status breakdown and project progress', async () => {
    const owner = await registerUser(app);
    const project = (
      await request(app).post('/api/projects').set(owner.authHeader).send({ name: 'P' })
    ).body.data.project;

    const make = (body) =>
      request(app).post(`/api/projects/${project._id}/tasks`).set(owner.authHeader).send(body);

    const a = await make({ title: 'A', priority: 'Critical' });
    await make({ title: 'B' });
    await request(app)
      .put(`/api/tasks/${a.body.data.task._id}`)
      .set(owner.authHeader)
      .send({ status: 'Done' });

    const res = await request(app).get('/api/dashboard/stats').set(owner.authHeader);

    expect(res.status).toBe(200);
    expect(res.body.data.totals.projects).toBe(1);
    expect(res.body.data.totals.tasks).toBe(2);
    expect(res.body.data.totals.critical).toBe(1);
    expect(res.body.data.byStatus.Done).toBe(1);
    expect(res.body.data.byStatus.Todo).toBe(1);
    expect(res.body.data.projectProgress[0].percent).toBe(50);
    expect(res.body.data.recentTasks.length).toBe(2);
  });

  it('scopes stats to the caller (empty for a new user)', async () => {
    const owner = await registerUser(app);
    const project = (
      await request(app).post('/api/projects').set(owner.authHeader).send({ name: 'P' })
    ).body.data.project;
    await request(app)
      .post(`/api/projects/${project._id}/tasks`)
      .set(owner.authHeader)
      .send({ title: 'A' });

    const outsider = await registerUser(app);
    const res = await request(app).get('/api/dashboard/stats').set(outsider.authHeader);

    expect(res.body.data.totals.projects).toBe(0);
    expect(res.body.data.totals.tasks).toBe(0);
  });

  it('requires authentication (401)', async () => {
    const res = await request(app).get('/api/dashboard/stats');
    expect(res.status).toBe(401);
  });
});
