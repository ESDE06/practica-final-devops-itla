const fs = require('fs');
const os = require('os');
const path = require('path');

const request = require('supertest');
const { createApp } = require('../src/app');

describe('API de tareas', () => {
  let app;


test('POST rechaza títulos que no sean texto', async () => {
  const r = await request(app)
    .post('/api/tareas')
    .send({ titulo: 123 });

  expect(r.status).toBe(400);
});

test('POST rechaza títulos con espacios vacíos', async () => {
  const r = await request(app)
    .post('/api/tareas')
    .send({ titulo: '   ' });

  expect(r.status).toBe(400);
});

test('SQLite conserva las tareas al crear otra conexión', async () => {
  const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'tareas-'));
  const dbPath = path.join(carpeta, 'tareas.sqlite');

  try {
    const primeraApp = await createApp({ dbPath });

    await request(primeraApp)
      .post('/api/tareas')
      .send({ titulo: 'Persistencia SQLite' });

    const segundaApp = await createApp({ dbPath });

    const r = await request(segundaApp).get('/api/tareas');

    expect(r.status).toBe(200);
    expect(r.body).toHaveLength(1);
    expect(r.body[0].titulo).toBe('Persistencia SQLite');
  } finally {
    fs.rmSync(carpeta, { recursive: true, force: true });
  }
});

  beforeEach(async () => {
    app = await createApp({ dbPath: ':memory:' });
  });

  test('GET /health responde ok', async () => {
    const r = await request(app).get('/health');

    expect(r.status).toBe(200);
    expect(r.body.estado).toBe('ok');
  });

  test('POST /api/tareas crea una tarea', async () => {
    const r = await request(app)
      .post('/api/tareas')
      .send({ titulo: 'Configurar pipeline' });

    expect(r.status).toBe(201);
    expect(r.body).toMatchObject({
      id: 1,
      titulo: 'Configurar pipeline',
      completada: false
    });
  });

  test('POST /api/tareas sin título devuelve 400', async () => {
    const r = await request(app)
      .post('/api/tareas')
      .send({});

    expect(r.status).toBe(400);
  });

  test('PATCH alterna el estado de una tarea', async () => {
    await request(app)
      .post('/api/tareas')
      .send({ titulo: 'Escribir pruebas' });

    const r = await request(app).patch('/api/tareas/1');

    expect(r.body.completada).toBe(true);
  });

  test('PATCH de una tarea inexistente devuelve 404', async () => {
    const r = await request(app).patch('/api/tareas/99');

    expect(r.status).toBe(404);
  });

  test('GET /metrics cuenta solicitudes y tareas', async () => {
    await request(app)
      .post('/api/tareas')
      .send({ titulo: 'Medir' });

    const r = await request(app).get('/metrics');

    expect(r.body.tareas).toBe(1);
    expect(r.body.solicitudes).toBeGreaterThanOrEqual(2);
  });
  
  test('Registra alertas cuando ocurre un error HTTP', async () => {
  const estadoAnterior = process.env.NODE_ENV;
  const consola = jest.spyOn(console, 'log').mockImplementation(() => {});

  process.env.NODE_ENV = 'development';

  try {
    await request(app)
      .post('/api/tareas')
      .send({});

    await request(app).get('/health');

    const registros = consola.mock.calls.map(llamada =>
      JSON.parse(llamada[0])
    );

    expect(registros[0].nivel).toBe('alerta');
    expect(registros[1].nivel).toBe('info');
  } finally {
    process.env.NODE_ENV = estadoAnterior;
    consola.mockRestore();
  }
});
});
