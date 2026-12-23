![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white) ![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black) ![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white) ![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white) ![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

# 📝 TaskFlow (V4)

> Aplicación web de gestión de tareas con arquitectura modular, API REST y modo oscuro.

Aplicación web desarrollada con **HTML5 semántico**, **Tailwind CSS** y **JavaScript (ES6 Modules)** en el frontend, conectada a una **API REST en Node.js y Express** en el backend. Incluye estadísticas en tiempo real, filtros de estado, prioridades, reordenación por *drag and drop* y accesibilidad con teclado/ARIA.

| Despliegue | URL |
| :--- | :--- |
| Frontend | [Vercel](https://ejercicio1apptareas.vercel.app/) |
| Repositorio | [GitHub](https://github.com/AntonicoG/TaskFlow-App) |

---

## Características

* **Backend REST modular (Node.js + Express):** Endpoints bajo `/api/v1/tasks` (`GET`, `POST`, `DELETE`) con validación estricta de negocio (título no vacío, máx. 100 caracteres, unicidad insensible a mayúsculas y prioridades `"baja"`, `"media"`, `"alta"`) y middleware global de errores.
* **Edición:** Modificación de tareas ya creadas (título, prioridad y estado completado) desde el formulario superior con botón de cancelar, exclusión de duplicados para el propio ID y sincronización con el backend (`PATCH`/`PUT`).
* **Modo claro / oscuro:** Alternancia en cabecera con detección automática del sistema (`prefers-color-scheme`) y persistencia de la preferencia.
* **Estadísticas y barra de progreso:** Contadores en tiempo real de tareas totales, pendientes, completadas y porcentaje de progreso.
* **Filtros dinámicos y prioridades:** Visualización de *Todas*, *Pendientes* o *Completadas* (`aria-pressed`) y etiquetas de prioridad.
* **Reordenación (*Drag and Drop*):** Permite arrastrar y soltar tareas para organizar la lista.
* **Diseño responsive y accesibilidad:** Adaptado a móvil y escritorio con navegación por teclado (`:focus-visible`), `<label>` y atributos `aria-*`.
* **Cliente HTTP asíncrono:** Comunicación mediante `fetch` con gestión de estados de carga, éxito y error en la interfaz.
---

## Tecnologías

| Frontend | Uso |
| :--- | :--- |
| HTML5 | Estructura semántica y accesibilidad (`aria-*`) |
| Tailwind CSS | Estilos responsive, Flexbox y soporte para modo oscuro |
| JavaScript (ES6 Modules) | Lógica de UI, filtros, *drag and drop* y consumo de la API |

| Backend | Uso |
| :--- | :--- |
| Node.js & Express | Servidor HTTP, enrutamiento `/api/v1/tasks` y middlewares |
| dotenv | Carga y validación de variables de entorno (`PORT`, `NODE_ENV`) |

| Auxiliares | Uso |
| :--- | :--- |
| Fetch API | Cliente HTTP asíncrono (`server/src/api/client.js`) |
| Vercel | Despliegue continuo del frontend |
| Git & GitHub | Control de versiones |

---

## Estructura del proyecto

```text
TaskFlow-App/
├── index.html                  # Estructura semántica, cabecera, modo oscuro y plantilla
├── app.js                      # Lógica de UI, estados de red, filtros, estadísticas y drag & drop
├── README.md                   # Documentación del proyecto
├── docs/
│   └── backend-api.md          # Documentación sobre Axios, Postman, Sentry y Swagger
└── server/                     # Backend Node.js + Express (arquitectura por capas)
    ├── .env                    # Variables de entorno (PORT, NODE_ENV)
    ├── package.json            # Dependencias y scripts del servidor
    └── src/
        ├── index.js            # Punto de entrada de Express y cadena de middlewares
        ├── api/
        │   └── client.js       # Cliente HTTP (fetch) consumido por el frontend
        ├── config/
        │   └── env.js          # Carga y validación de variables de entorno con dotenv
        ├── routes/
        │   └── task.routes.js  # Definición de endpoints REST bajo /api/v1/tasks
        ├── controllers/
        │   └── task.controller.js # Capa HTTP: extrae req/res y delega al servicio
        └── services/
            └── task.service.js # Capa de negocio: validaciones y persistencia en memoria
```

### Arquitectura de capas y middlewares

* **Capas del servidor:** `config/` centraliza variables de entorno; `routes/` mapea los endpoints REST; `controllers/` gestiona peticiones/respuestas HTTP (`200`, `201`, `204`); y `services/` aplica las reglas de negocio y persistencia en memoria.
* **Cadena de middlewares (`index.js`):**
  1. `express.json()`: Deserializa el cuerpo de las peticiones JSON en `req.body`.
  2. `app.use('/api/v1/tasks', taskRoutes)`: Enrutamiento versionado hacia el módulo de tareas.
  3. `(err, req, res, next)`: Middleware global de errores que mapea fallos a `400 Bad Request`, `404 Not Found` o `500 Internal Server Error` sin exponer *stack traces*.

---

## Ejemplos prácticos de la API REST

**Base URL (entorno local):** `http://localhost:3000/api/v1/tasks`

* **Obtener todas las tareas (`GET`):**

  ```bash
  curl -X GET http://localhost:3000/api/v1/tasks
  ```

  Respuesta `200 OK`: `[{"id": "1733310000000", "title": "Revisar documentación", "priority": "alta", "completed": false}]`

* **Crear una tarea (`POST`):**

  ```bash
  curl -X POST http://localhost:3000/api/v1/tasks \
    -H "Content-Type: application/json" \
    -d '{"title": "Preparar presentación", "priority": "media"}'
  ```

  Respuesta `201 Created`: devuelve la tarea creada con su `id` y `"completed": false` (o `400 Bad Request` si falla una validación, ej. título duplicado).

* **Eliminar una tarea (`DELETE`):**

  ```bash
  curl -X DELETE http://localhost:3000/api/v1/tasks/1733310054321
  ```

  Respuestas posibles: `204 No Content` (eliminada) o `404 Not Found` (si el `id` no existe).

---

## Cómo ejecutarlo en local

1. **Clonar el repositorio:**

   ```bash
   git clone https://github.com/AntonicoG/TaskFlow-App.git
   cd TaskFlow-App
   ```
2. **Arrancar el backend:**

   ```bash
   cd server
   npm install
   npm run dev
   ```

   El servidor quedará escuchando en `http://localhost:3000`.
3. **Abrir el frontend:** Abre `index.html` mediante un servidor HTTP local (por ejemplo, la extensión **Live Server** en VS Code) para cargar los módulos ES6 correctamente.

---

*Desarrollado por **Antonio G.** — TaskFlow V3 — 2026*