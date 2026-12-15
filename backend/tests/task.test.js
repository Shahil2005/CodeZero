const request = require('supertest');
const app = require('../src/app');
const { connect, clearDatabase, closeDatabase, registerUser } = require('./setup');

beforeAll(connect);
afterEach(clearDatabase);
afterAll(closeDatabase);

async function createProject(authHeader, body = { name: 'Project' }) {
  const res = await request(app).post('/api/projects').set(authHeader).send(body);
  return res.body.data.project;
}

describe('Task API', () => {
  it('creates a task in a project', async () => {
    const owner = await registerUser(app);
    const project = await createProject(owner.authHeader);

    const res = await request(app)
      .post(`/api/projects/${project._id}/tasks`)
      .set(owner.authHeader)
      .send({ title: 'Build login', priority: 'High' });

    expect(res.status).toBe(201);
    expect(res.body.data.task.title).toBe('Build login');
    expect(res.body.data.task.status).toBe('Todo');
    expect(res.body.data.task.priority).toBe('High');
    expect(res.body.data.task.createdBy._id).toBe(owner.user._id);
  });

  it('rejects a task without a title (400)', async () => {
    const owner = await registerUser(app);
    const project = await createProject(owner.authHeader);

    const res = await request(app)
      .post(`/api/projects/${project._id}/tasks`)
      .set(owner.authHeader)
      .send({ description: 'no title' });

    expect(res.status).toBe(400);
  });

  it('rejects an invalid status (400)', async () => {
    const owner = await registerUser(app);
    const project = await createProject(owner.authHeader);

    const res = await request(app)
      .post(`/api/projects/${project._id}/tasks`)
      .set(owner.authHeader)
      .send({ title: 'x', status: 'Nonsense' });

    expect(res.status).toBe(400);
  });

  it('updates a task status and priority', async () => {
    const owner = await registerUser(app);
    const project = await createProject(owner.authHeader);
    const created = await request(app)
      .post(`/api/projects/${project._id}/tasks`)
      .set(owner.authHeader)
      .send({ title: 'Task' });

    const res = await request(app)
      .put(`/api/tasks/${created.body.data.task._id}`)
      .set(owner.authHeader)
      .send({ status: 'In Progress', priority: 'Critical' });

    expect(res.status).toBe(200);
    expect(res.body.data.task.status).toBe('In Progress');
    expect(res.body.data.task.priority).toBe('Critical');
  });

  it('assigns a task to a project member', async () => {
    const owner = await registerUser(app);
    const member = await registerUser(app);
    const project = await createProject(owner.authHeader, {
      name: 'Shared',
      members: [member.user._id],
    });
    const created = await request(app)
      .post(`/api/projects/${project._id}/tasks`)
      .set(owner.authHeader)
      .send({ title: 'Assign me' });

    const res = await request(app)
      .put(`/api/tasks/${created.body.data.task._id}`)
      .set(owner.authHeader)
      .send({ assignedTo: member.user._id });

    expect(res.status).toBe(200);
    expect(res.body.data.task.assignedTo._id).toBe(member.user._id);
  });

  it('rejects assigning to a non-member (400)', async () => {
    const owner = await registerUser(app);
    const outsider = await registerUser(app);
    const project = await createProject(owner.authHeader);
    const created = await request(app)
      .post(`/api/projects/${project._id}/tasks`)
      .set(owner.authHeader)
      .send({ title: 'Task' });

    const res = await request(app)
      .put(`/api/tasks/${created.body.data.task._id}`)
      .set(owner.authHeader)
      .send({ assignedTo: outsider.user._id });

    expect(res.status).toBe(400);
  });

  it('forbids a non-member from reading a task (403)', async () => {
    const owner = await registerUser(app);
    const outsider = await registerUser(app);
    const project = await createProject(owner.authHeader);
    const created = await request(app)
      .post(`/api/projects/${project._id}/tasks`)
      .set(owner.authHeader)
      .send({ title: 'Secret task' });

    const res = await request(app)
      .get(`/api/tasks/${created.body.data.task._id}`)
      .set(outsider.authHeader);

    expect(res.status).toBe(403);
  });

  it('forbids a non-member from creating a task in the project (403)', async () => {
    const owner = await registerUser(app);
    const outsider = await registerUser(app);
    const project = await createProject(owner.authHeader);

    const res = await request(app)
      .post(`/api/projects/${project._id}/tasks`)
      .set(outsider.authHeader)
      .send({ title: 'Intruder task' });

    expect(res.status).toBe(403);
  });
});
