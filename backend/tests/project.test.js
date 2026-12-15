const request = require('supertest');
const app = require('../src/app');
const { connect, clearDatabase, closeDatabase, registerUser } = require('./setup');

beforeAll(connect);
afterEach(clearDatabase);
afterAll(closeDatabase);

describe('Project API', () => {
  it('creates a project owned by the caller', async () => {
    const { authHeader, user } = await registerUser(app);

    const res = await request(app)
      .post('/api/projects')
      .set(authHeader)
      .send({ name: 'DevTask', description: 'Task tracker' });

    expect(res.status).toBe(201);
    expect(res.body.data.project.name).toBe('DevTask');
    expect(res.body.data.project.owner._id).toBe(user._id);
  });

  it('rejects a project without a name (400)', async () => {
    const { authHeader } = await registerUser(app);
    const res = await request(app).post('/api/projects').set(authHeader).send({ description: 'x' });
    expect(res.status).toBe(400);
  });

  it('lists only projects the caller owns or is a member of', async () => {
    const owner = await registerUser(app);
    const outsider = await registerUser(app);
    await request(app).post('/api/projects').set(owner.authHeader).send({ name: 'Mine' });

    const ownerList = await request(app).get('/api/projects').set(owner.authHeader);
    const outsiderList = await request(app).get('/api/projects').set(outsider.authHeader);

    expect(ownerList.body.data.projects).toHaveLength(1);
    expect(outsiderList.body.data.projects).toHaveLength(0);
  });

  it('forbids a non-member from viewing a project (403)', async () => {
    const owner = await registerUser(app);
    const outsider = await registerUser(app);
    const created = await request(app)
      .post('/api/projects')
      .set(owner.authHeader)
      .send({ name: 'Private' });

    const res = await request(app)
      .get(`/api/projects/${created.body.data.project._id}`)
      .set(outsider.authHeader);

    expect(res.status).toBe(403);
  });

  it('lets a member view but only the owner update (403 for member)', async () => {
    const owner = await registerUser(app);
    const member = await registerUser(app);
    const created = await request(app)
      .post('/api/projects')
      .set(owner.authHeader)
      .send({ name: 'Shared', members: [member.user._id] });
    const projectId = created.body.data.project._id;

    const memberView = await request(app)
      .get(`/api/projects/${projectId}`)
      .set(member.authHeader);
    expect(memberView.status).toBe(200);

    const memberUpdate = await request(app)
      .put(`/api/projects/${projectId}`)
      .set(member.authHeader)
      .send({ name: 'Hijacked' });
    expect(memberUpdate.status).toBe(403);
  });

  it('requires authentication (401)', async () => {
    const res = await request(app).get('/api/projects');
    expect(res.status).toBe(401);
  });

  it('returns 400 for an invalid project id', async () => {
    const { authHeader } = await registerUser(app);
    const res = await request(app).get('/api/projects/not-a-valid-id').set(authHeader);
    expect(res.status).toBe(400);
  });
});
