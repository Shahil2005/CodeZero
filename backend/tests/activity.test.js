const request = require('supertest');
const app = require('../src/app');
const { connect, clearDatabase, closeDatabase, registerUser } = require('./setup');

beforeAll(connect);
afterEach(clearDatabase);
afterAll(closeDatabase);

async function seed() {
  const owner = await registerUser(app);
  const project = (
    await request(app).post('/api/projects').set(owner.authHeader).send({ name: 'P' })
  ).body.data.project;
  const task = (
    await request(app)
      .post(`/api/projects/${project._id}/tasks`)
      .set(owner.authHeader)
      .send({ title: 'T' })
  ).body.data.task;
  return { owner, project, task };
}

function actions(res) {
  return res.body.data.activity.map((a) => a.action);
}

describe('Activity history', () => {
  it('logs task creation', async () => {
    const { owner, task } = await seed();
    const res = await request(app).get(`/api/tasks/${task._id}/activity`).set(owner.authHeader);
    expect(actions(res)).toContain('Task created');
  });

  it('logs a status change and completion', async () => {
    const { owner, task } = await seed();
    await request(app)
      .put(`/api/tasks/${task._id}`)
      .set(owner.authHeader)
      .send({ status: 'In Progress' });
    await request(app).put(`/api/tasks/${task._id}`).set(owner.authHeader).send({ status: 'Done' });

    const res = await request(app).get(`/api/tasks/${task._id}/activity`).set(owner.authHeader);
    const logged = actions(res);
    expect(logged).toContain('Status changed');
    expect(logged).toContain('Task completed');
  });

  it('logs assignment and comment events', async () => {
    const { owner, task } = await seed();
    await request(app)
      .put(`/api/tasks/${task._id}`)
      .set(owner.authHeader)
      .send({ assignedTo: owner.user._id });
    await request(app)
      .post(`/api/tasks/${task._id}/comments`)
      .set(owner.authHeader)
      .send({ content: 'hi' });

    const res = await request(app).get(`/api/tasks/${task._id}/activity`).set(owner.authHeader);
    const logged = actions(res);
    expect(logged).toContain('Task assigned');
    expect(logged).toContain('Comment added');
  });

  it('forbids a non-member from reading activity (403)', async () => {
    const { task } = await seed();
    const outsider = await registerUser(app);
    const res = await request(app).get(`/api/tasks/${task._id}/activity`).set(outsider.authHeader);
    expect(res.status).toBe(403);
  });
});
