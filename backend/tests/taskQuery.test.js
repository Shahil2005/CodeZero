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

  const make = (body) =>
    request(app).post(`/api/projects/${project._id}/tasks`).set(owner.authHeader).send(body);

  await make({ title: 'Fix login bug', status: 'Todo', priority: 'Low' });
  await make({ title: 'Add dashboard', status: 'In Progress', priority: 'Critical' });
  await make({ title: 'Write tests', status: 'Done', priority: 'High' });

  return { owner, project };
}

describe('Task search/filter/sort', () => {
  it('searches by title (case-insensitive)', async () => {
    const { owner, project } = await seed();
    const res = await request(app)
      .get(`/api/projects/${project._id}/tasks?search=LOGIN`)
      .set(owner.authHeader);

    expect(res.body.data.tasks).toHaveLength(1);
    expect(res.body.data.tasks[0].title).toBe('Fix login bug');
  });

  it('filters by status', async () => {
    const { owner, project } = await seed();
    const res = await request(app)
      .get(`/api/projects/${project._id}/tasks?status=Done`)
      .set(owner.authHeader);

    expect(res.body.data.tasks).toHaveLength(1);
    expect(res.body.data.tasks[0].status).toBe('Done');
  });

  it('filters by priority', async () => {
    const { owner, project } = await seed();
    const res = await request(app)
      .get(`/api/projects/${project._id}/tasks?priority=Critical`)
      .set(owner.authHeader);

    expect(res.body.data.tasks).toHaveLength(1);
    expect(res.body.data.tasks[0].priority).toBe('Critical');
  });

  it('sorts by priority descending (Critical first)', async () => {
    const { owner, project } = await seed();
    const res = await request(app)
      .get(`/api/projects/${project._id}/tasks?sortBy=priority&order=desc`)
      .set(owner.authHeader);

    const priorities = res.body.data.tasks.map((t) => t.priority);
    expect(priorities).toEqual(['Critical', 'High', 'Low']);
  });
});
