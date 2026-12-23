const taskService = require('../services/task.service');

const VALID_PRIORITIES = ['baja', 'media', 'alta'];

function getTasks(req, res, next) {
  try {
    const tasks = taskService.obtenerTodas();
    return res.status(200).json(tasks);
  } catch (error) {
    return next(error);
  }
}

function createTask(req, res, next) {
  try {
    const body = req.body;

    if (!body || typeof body !== 'object') {
      return res
        .status(400)
        .json({ error: 'El cuerpo de la petición debe ser un objeto JSON válido' });
    }

    if (typeof body.title !== 'string') {
      return res
        .status(400)
        .json({ error: 'El campo "title" es obligatorio y debe ser texto' });
    }

    const trimmedTitle = body.title.trim();

    if (trimmedTitle.length === 0) {
      return res
        .status(400)
        .json({ error: 'El título no puede estar vacío' });
    }

    if (trimmedTitle.length > 100) {
      return res
        .status(400)
        .json({ error: 'El título no puede superar los 100 caracteres' });
    }

    if (typeof body.priority !== 'string') {
      return res
        .status(400)
        .json({ error: 'El campo "priority" es obligatorio' });
    }

    const normalizedPriority = body.priority.trim().toLowerCase();

    if (!VALID_PRIORITIES.includes(normalizedPriority)) {
      return res.status(400).json({
        error: 'La prioridad debe ser exactamente "baja", "media" o "alta"',
      });
    }

    const createdTask = taskService.crearTarea({
      ...body,
      title: trimmedTitle,
      priority: normalizedPriority,
    });

    return res.status(201).json(createdTask);
  } catch (error) {
    if (error.message && error.message.startsWith('VALIDATION_ERROR:')) {
      return res.status(400).json({
        error: error.message.replace('VALIDATION_ERROR: ', ''),
      });
    }
    return next(error);
  }
}

function updateTask(req, res, next) {
  try {
    const { id } = req.params;
    const body = req.body;

    if (!id || String(id).trim() === '') {
      return res.status(400).json({ error: 'El ID de la tarea es obligatorio' });
    }

    if (!body || typeof body !== 'object') {
      return res
        .status(400)
        .json({ error: 'El cuerpo de la petición debe ser un objeto JSON válido' });
    }

    const payload = {};

    if (body.title !== undefined) {
      if (typeof body.title !== 'string') {
        return res
          .status(400)
          .json({ error: 'El campo "title" debe ser texto' });
      }
      const trimmedTitle = body.title.trim();
      if (trimmedTitle.length === 0) {
        return res.status(400).json({ error: 'El título no puede estar vacío' });
      }
      if (trimmedTitle.length > 100) {
        return res
          .status(400)
          .json({ error: 'El título no puede superar los 100 caracteres' });
      }
      payload.title = trimmedTitle;
    }

    if (body.priority !== undefined) {
      if (typeof body.priority !== 'string') {
        return res
          .status(400)
          .json({ error: 'El campo "priority" debe ser texto' });
      }
      const normalizedPriority = body.priority.trim().toLowerCase();
      if (!VALID_PRIORITIES.includes(normalizedPriority)) {
        return res.status(400).json({
          error: 'La prioridad debe ser exactamente "baja", "media" o "alta"',
        });
      }
      payload.priority = normalizedPriority;
    }

    if (body.completed !== undefined) {
      payload.completed = Boolean(body.completed);
    }

    const updatedTask = taskService.actualizarTarea(id, payload);
    return res.status(200).json(updatedTask);
  } catch (error) {
    if (error.message && error.message.startsWith('VALIDATION_ERROR:')) {
      return res.status(400).json({
        error: error.message.replace('VALIDATION_ERROR: ', ''),
      });
    }
    return next(error);
  }
}

function deleteTask(req, res, next) {
  try {
    const { id } = req.params;

    if (!id || String(id).trim() === '') {
      return res.status(400).json({ error: 'El ID de la tarea es obligatorio' });
    }

    taskService.eliminarTarea(id);
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
};
