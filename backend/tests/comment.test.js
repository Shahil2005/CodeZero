const request = require('supertest');
const app = require('../src/app');
const { connect, clearDatabase, closeDatabase, registerUser } = require('./setup');

beforeAll(connect);
afterEach(clearDatabase);
afterAll(closeDatabase);

async function seedTask() {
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

describe('Comment API', () => {
  it('adds a comment to a task', async () => {
    const { owner, task } = await seedTask();
    const res = await request(app)
      .post(`/api/tasks/${task._id}/comments`)
      .set(owner.authHeader)
      .send({ content: 'Looks good' });

    expect(res.status).toBe(201);
    expect(res.body.data.comment.content).toBe('Looks good');
    expect(res.body.data.comment.author._id).toBe(owner.user._id);
  });

  it('rejects an empty comment (400)', async () => {
    const { owner, task } = await seedTask();
    const res = await request(app)
      .post(`/api/tasks/${task._id}/comments`)
      .set(owner.authHeader)
      .send({ content: '   ' });

    expect(res.status).toBe(400);
  });

  it('lists comments for a task', async () => {
    const { owner, task } = await seedTask();
    await request(app)
      .post(`/api/tasks/${task._id}/comments`)
      .set(owner.authHeader)
      .send({ content: 'one' });

    const res = await request(app).get(`/api/tasks/${task._id}/comments`).set(owner.authHeader);
    expect(res.body.data.comments).toHaveLength(1);
  });

  it('lets the author edit and delete their comment', async () => {
    const { owner, task } = await seedTask();
    const created = await request(app)
      .post(`/api/tasks/${task._id}/comments`)
      .set(owner.authHeader)
      .send({ content: 'draft' });
    const commentId = created.body.data.comment._id;

    const edit = await request(app)
      .put(`/api/comments/${commentId}`)
      .set(owner.authHeader)
      .send({ content: 'final' });
    expect(edit.status).toBe(200);
    expect(edit.body.data.comment.content).toBe('final');

    const del = await request(app).delete(`/api/comments/${commentId}`).set(owner.authHeader);
    expect(del.status).toBe(200);
  });

  it('forbids editing another user comment (403)', async () => {
    const { owner, project, task } = await seedTask();
    const member = await registerUser(app);
    await request(app)
      .put(`/api/projects/${project._id}`)
      .set(owner.authHeader)
      .send({ members: [member.user._id] });

    const created = await request(app)
      .post(`/api/tasks/${task._id}/comments`)
      .set(owner.authHeader)
      .send({ content: 'owner comment' });

    const res = await request(app)
      .put(`/api/comments/${created.body.data.comment._id}`)
      .set(member.authHeader)
      .send({ content: 'hijack' });

    expect(res.status).toBe(403);
  });
});
