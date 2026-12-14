const path = require("path");
const express = require("express");
const cors = require('cors');
const config = require('./config/env');
const taskRoutes = require('./routes/task.routes');

const app = express();

// Servir archivos estáticos desde la raíz del proyecto (o desde public/ si los mueves allí)
app.use(express.static(path.join(__dirname, "../../public")));

// Middlewares globales
app.use(cors());
app.use(express.json());

// Rutas de tareas bajo /api/v1/tasks
app.use('/api/v1/tasks', taskRoutes);

// Middleware final de manejo global de errores (4 parámetros)
app.use((err, req, res, next) => {
  if (err && err.message === 'NOT_FOUND') {
    return res.status(404).json({ error: 'Recurso no encontrado' });
  }

  console.error(err);
  return res.status(500).json({ error: 'Error interno del servidor' });
});

// Solo escuchar puerto en ejecución directa (desarrollo local)
if (require.main === module) {
  app.listen(config.port, () => {
    console.log(`Servidor corriendo en http://localhost:${config.port}`);
  });
}

module.exports = app;