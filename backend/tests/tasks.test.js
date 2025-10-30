process.env.DATABASE_PATH = ':memory:';

const request = require('supertest');
const app = require('../src/app');
const db = require('../src/db');

describe('Tasks API', () => {
  beforeEach(() => {
    db.clearTasks();
  });

  test('creates a task with POST /tasks', async () => {
    const response = await request(app)
      .post('/tasks')
      .send({ title: 'Buy milk' })
      .expect(201);

    expect(response.body).toMatchObject({
      id: expect.any(Number),
      title: 'Buy milk',
      completed: false,
      created_at: expect.any(String)
    });
  });

  test('rejects invalid payloads on POST /tasks', async () => {
    await request(app).post('/tasks').send({}).expect(400);
    await request(app).post('/tasks').send({ title: '' }).expect(400);
  });

  test('lists tasks with GET /tasks', async () => {
    await request(app).post('/tasks').send({ title: 'Task 1' });
    await request(app).post('/tasks').send({ title: 'Task 2' });

    const response = await request(app).get('/tasks').expect(200);

    expect(response.body).toHaveLength(2);
    expect(response.body[0]).toMatchObject({ title: 'Task 1', completed: false });
    expect(response.body[1]).toMatchObject({ title: 'Task 2', completed: false });
  });

  test('marks a task as completed with PUT /tasks/:id', async () => {
    const createResponse = await request(app)
      .post('/tasks')
      .send({ title: 'Finish challenge' });

    const taskId = createResponse.body.id;

    const response = await request(app).put(`/tasks/${taskId}`).expect(200);

    expect(response.body.completed).toBe(true);

    const listResponse = await request(app).get('/tasks');
    const updatedTask = listResponse.body.find((task) => task.id === taskId);
    expect(updatedTask.completed).toBe(true);
  });

  test('returns 404 for unknown tasks on PUT /tasks/:id', async () => {
    await request(app).put('/tasks/999').expect(404);
  });
});
