
const express = require('express');
const path = require('path');
const fs = require('fs');
const initSqlJs = require('sql.js');

async function createApp(opciones = {}) {
  const app = express();

  const dbPath = opciones.dbPath || path.join(__dirname, '..', 'data', 'tareas.sqlite');

  const SQL = await initSqlJs();

  let db;

  if (dbPath !== ':memory:' && fs.existsSync(dbPath)) {
    const archivo = fs.readFileSync(dbPath);
    db = new SQL.Database(archivo);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS tareas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo TEXT NOT NULL,
      completada INTEGER DEFAULT 0
    )
  `);

  function guardarBaseDatos() {
    if (dbPath !== ':memory:') {
      const carpeta = path.dirname(dbPath);
      fs.mkdirSync(carpeta, { recursive: true });
      fs.writeFileSync(dbPath, Buffer.from(db.export()));
    }
  }

  function obtenerTareas() {
    const resultado = db.exec('SELECT * FROM tareas ORDER BY id');

    if (resultado.length === 0) return [];

    return resultado[0].values.map(fila => ({
      id: fila[0],
      titulo: fila[1],
      completada: Boolean(fila[2])
    }));
  }

  const metricas = {
    solicitudes: 0,
    errores: 0,
    inicio: Date.now()
  };

  app.use(express.json());
  app.use(express.static(path.join(__dirname, '..', 'public')));

app.use((req, res, next) => {
  metricas.solicitudes++;

  const inicio = Date.now();

  res.on('finish', () => {
  const esError = res.statusCode >= 400;

if (esError) {
  metricas.errores++;
}

if (process.env.NODE_ENV !== 'test') {
  console.log(JSON.stringify({
    nivel: esError ? 'alerta' : 'info',
    mensaje: esError
      ? 'ALERTA: Se detecto una respuesta HTTP con error'
      : 'Solicitud procesada correctamente',
    metodo: req.method,
    ruta: req.path,
    estado: res.statusCode,
    ms: Date.now() - inicio
  }));
}
  });

  next();
});

  app.get('/health', (req, res) => {
    res.json({ estado: 'ok' });
  });

  app.get('/metrics', (req, res) => {
    res.json({
      solicitudes: metricas.solicitudes,
      errores: metricas.errores,
      tareas: obtenerTareas().length,
      segundosActivo: Math.round((Date.now() - metricas.inicio) / 1000)
    });
  });

  app.get('/api/tareas', (req, res) => {
    res.json(obtenerTareas());
  });

  app.post('/api/tareas', (req, res) => {
    const titulo = typeof req.body?.titulo === 'string'
      ? req.body.titulo.trim()
      : '';

    if (!titulo) {
      return res.status(400).json({
        error: 'El título es obligatorio'
      });
    }

    db.run(
      'INSERT INTO tareas (titulo, completada) VALUES (?, 0)',
      [titulo]
    );

    guardarBaseDatos();

    const resultado = db.exec('SELECT last_insert_rowid() AS id');
    const id = resultado[0].values[0][0];

    res.status(201).json({
      id,
      titulo,
      completada: false
    });
  });

  app.patch('/api/tareas/:id', (req, res) => {
    const id = Number(req.params.id);

    const resultado = db.exec(
      'SELECT * FROM tareas WHERE id = ?',
      [id]
    );

    if (resultado.length === 0 || resultado[0].values.length === 0) {
      return res.status(404).json({
        error: 'Tarea no encontrada'
      });
    }

    const completada = resultado[0].values[0][2] ? 0 : 1;

    db.run(
      'UPDATE tareas SET completada = ? WHERE id = ?',
      [completada, id]
    );

    guardarBaseDatos();

    res.json({
      id,
      titulo: resultado[0].values[0][1],
      completada: Boolean(completada)
    });
  });

  return app;
}

module.exports = { createApp };
