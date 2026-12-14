# TaskFlow (V3)

Aplicación web de gestión de tareas desarrollada con **HTML5 semántico**, **Tailwind CSS** y **JavaScript (ES6 Modules)** en el frontend, conectada a una **API REST en Node.js y Express** en el backend. Incluye modo claro/oscuro, estadísticas avanzadas con porcentaje de completado, filtros de estado, prioridades, reordenación por *drag and drop* y accesibilidad con teclado/ARIA.

## Demo en vivo

* **URL de despliegue:** `https://ejercicio1apptareas.vercel.app/`
* **Repositorio:** `https://github.com/AntonicoG/TaskFlow-App`

---

## Novedades de la V3

* **Migración a Backend REST (Node.js + Express):** Sustitución de `LocalStorage` por una API REST modular en `server/` con endpoints bajo `/api/v1/tasks` (`GET`, `POST`, `DELETE`), validación estricta de reglas de negocio (título no vacío, máximo 100 caracteres, unicidad sin distinción de mayúsculas y prioridades `"baja"`, `"media"`, `"alta"`), variables de entorno con `dotenv` y middleware global de manejo de errores.
* **Cliente HTTP asíncrono:** Conexión desde el frontend mediante `fetch` (`server/src/api/client.js`) con gestión explícita de estados de **carga**, **éxito** y **error** en la interfaz.
* **Modo claro / oscuro:** Botón en la cabecera para alternar entre tema claro y oscuro, con detección automática de la preferencia del sistema (`prefers-color-scheme`) y guardado de la elección del usuario.
* **Panel de estadísticas mejorado:** Incorporación del **porcentaje de tareas completadas** junto con una barra de progreso dinámica en tiempo real.
* **Rediseño de cabecera e identidad visual:** Logotipo personalizado con las iniciales **TF** y un icono de *check* integrado, título **TaskFlow** ampliado, descripción breve de la aplicación y firma de autoría (`by: Antonio G.`).

---

## Funcionalidades principales
- **Creación y validación de tareas:** Formulario con validación en cliente y servidor, selección de prioridad (*Baja*, *Media*, *Alta*) y retorno automático del foco al campo de texto.
- **Completar y eliminar tareas:** Marcar tareas como completadas (con tachado y cambio visual) o eliminarlas sincronizando con el servidor.
## Nuevas Funcionalidades V2.0: Validaciones y reglas de negocio
Al crear o editar una tarea en **TaskFlow**, se aplican las siguientes validaciones obligatorias:

- **Título no vacío:** El título (una vez eliminados los espacios al inicio y al final con `.trim()`) no puede estar vacío.
- **Longitud máxima:** El título no puede superar los **100 caracteres**.
- **Título único:** No se permite repetir un título ya existente, sin distinguir entre mayúsculas y minúsculas (por ejemplo, `Revisar` y `revisar` se consideran iguales).
- **Prioridad válida:** La prioridad debe ser exactamente uno de estos tres valores: `"baja"`, `"media"` o `"alta"`.

## Funcionalidades implementadas
- **Creación de tareas con ID único:** Formulario con validación básica, selección de prioridad (*Baja*, *Media*, *Alta*) y retorno automático del foco al campo de texto.
- **Completar y eliminar tareas:** Marcar tareas como completadas (con tachado y cambio visual) o eliminarlas de forma inmediata.
- **Filtros dinámicos:** Visualización de **Todas**, **Pendientes** o **Completadas**, con indicación visual y de estado (`aria-pressed`) del filtro activo.
- **Estadísticas en tiempo real:** Contadores de tareas totales, pendientes, completadas y porcentaje de progreso.
- **Reordenación (*Drag and Drop*):** Permite arrastrar y soltar tareas para cambiar su orden en la lista.
- **Diseño responsive y accesibilidad:** Adaptado a móvil y escritorio con Flexbox/utilidades de Tailwind, navegación por teclado (`:focus-visible`), etiquetas `<label>` y atributos `aria-*`.

* **Creación y validación de tareas:** Formulario con validación en cliente y servidor, selección de prioridad (*Baja*, *Media*, *Alta*) y retorno automático del foco al campo de texto.
* **Completar y eliminar tareas:** Marcar tareas como completadas (con tachado y cambio visual) o eliminarlas sincronizando con el servidor.
* **Filtros dinámicos:** Visualización de **Todas**, **Pendientes** o **Completadas**, con indicación visual y de estado (`aria-pressed`) del filtro activo.
* **Estadísticas en tiempo real:** Contadores de tareas totales, pendientes, completadas y porcentaje de progreso.
* **Reordenación (*Drag and Drop*):** Permite arrastrar y soltar tareas para cambiar su orden en la lista.
* **Diseño responsive y accesibilidad:** Adaptado a móvil y escritorio con Flexbox/utilidades de Tailwind, navegación por teclado (`:focus-visible`), etiquetas `<label>` y atributos `aria-*`.

---

## Arquitectura del proyecto y diseño de carpetas

El proyecto separa la interfaz de usuario (en la raíz) de la lógica del servidor (`server/`). En el backend se ha elegido una **arquitectura modular por capas** (*Layered Architecture*) para aplicar el principio de responsabilidad única (*Single Responsibility Principle*):

```text
├── index.html                  # Estructura semántica, cabecera, modo oscuro y plantilla
├── app.js                      # Lógica de UI, estados de red, filtros, estadísticas y drag & drop
├── README.md                   # Documentación del proyecto
├── docs/
│   └── backend-api.md          # Documentación sobre Axios, Postman, Sentry y Swagger
└── server/                     # Backend Node.js + Express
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

### Responsabilidad de cada capa
* **`config/` (`env.js`):** Centraliza la lectura de variables de entorno mediante `dotenv`, evitando valores *hardcodeados* en el código fuente y asegurando que el servidor disponga de configuración válida al arrancar.
* **`routes/` (`task.routes.js`):** Define el mapa de rutas de la API REST (`GET /`, `POST /`, `DELETE /:id`) y las enlaza con los métodos del controlador. No contiene lógica de negocio.
* **`controllers/` (`task.controller.js`):** Actúa como puente entre el protocolo HTTP y la lógica de la aplicación. Extrae parámetros (`req.params`, `req.body`), invoca al servicio correspondiente, devuelve el código de estado HTTP adecuado (`200`, `201`, `204`) y delega cualquier excepción a `next(err)`.
* **`services/` (`task.service.js`):** Contiene la lógica de negocio pura y el acceso a datos (actualmente un *array* en memoria). Aquí se ejecutan las validaciones de título (no vacío, máximo 100 caracteres, unicidad insensible a mayúsculas) y prioridad, lanzando errores tipados cuando no se cumplen.
* **`api/` (`client.js`):** Encapsula las llamadas `fetch` del frontend hacia el servidor, centralizando cabeceras, parseo de JSON y manejo de respuestas HTTP no exitosas.

---

## Funcionamiento técnico de los Middlewares

En Express, un *middleware* es una función interceptora dentro del ciclo petición-respuesta (*Request-Response Cycle*) con acceso a los objetos `req` (petición), `res` (respuesta) y a la función `next` para ceder el control al siguiente eslabón de la cadena.

En `server/src/index.js` los middlewares se ejecutan de forma secuencial en el siguiente orden:

1. **Middleware de análisis de cuerpo JSON (`express.json()`):**
   * **Función:** Intercepta las peticiones entrantes cuya cabecera `Content-Type` sea `application/json`, lee el *stream* de datos del cuerpo (*body*) y lo deserializa en un objeto JavaScript accesible desde `req.body`.
   * **Comportamiento ante fallos:** Si el cliente envía un JSON sintácticamente inválido, `express.json()` genera un `SyntaxError` y lo pasa automáticamente al middleware de errores.

2. **Middleware de enrutamiento versionado (`app.use('/api/v1/tasks', taskRoutes)`):**
   * **Función:** Monta el *router* modular `taskRoutes` bajo el prefijo `/api/v1/tasks`. Permite versionar la API (`/v1/`) para facilitar futuras evoluciones sin romper clientes existentes y delega cada verbo HTTP al controlador correspondiente.

3. **Middleware global de manejo de errores (`(err, req, res, next)`):**
   * **Función:** Es un middleware especial de **4 parámetros** ubicado al final de la cadena en `index.js`. Express lo invoca únicamente cuando un controlador o middleware previo llama a `next(err)` o lanza una excepción síncrona.
   * **Mapeo de códigos de estado:**
     * **`404 Not Found`:** Si el error incluye el identificador `NOT_FOUND` (por ejemplo, al intentar eliminar un `id` inexistente).
     * **`400 Bad Request`:** Si el error proviene de una regla de validación de negocio (título vacío, duplicado, >100 caracteres o prioridad no permitida).
     * **`500 Internal Server Error`:** Para cualquier fallo inesperado del servidor, devolviendo un mensaje JSON genérico sin exponer *stack traces* internos al cliente.

---

## Ejemplos prácticos de la API REST

**Base URL (entorno local):** `http://localhost:3000/api/v1/tasks`

### 1. Obtener todas las tareas (`GET`)
```bash
curl -X GET http://localhost:3000/api/v1/tasks
```
**Respuesta (`200 OK`):**
```json
[
  {
    "id": "1733310000000",
    "title": "Revisar documentación",
    "priority": "alta",
    "completed": false
  }
]
```

### 2. Crear una nueva tarea (`POST`)
```bash
curl -X POST http://localhost:3000/api/v1/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Preparar presentación", "priority": "media"}'
```
**Respuesta (`201 Created`):**
```json
{
  "id": "1733310054321",
  "title": "Preparar presentación",
  "priority": "media",
  "completed": false
}
```
**Ejemplo de error de validación (`400 Bad Request`):**
```json
{
  "error": "Ya existe una tarea con ese título."
}
```

### 3. Eliminar una tarea (`DELETE`)
```bash
curl -X DELETE http://localhost:3000/api/v1/tasks/1733310054321
```
**Respuestas posibles:**
* **`204 No Content`:** La tarea se ha eliminado correctamente (sin cuerpo en la respuesta).
* **`404 Not Found`:** No existe ninguna tarea con ese `id`.

---

## Cómo ejecutarlo en local

1. **Arrancar el backend:**
   ```bash
   cd server
   npm install
   npm run dev
   ```
   El servidor quedará escuchando en `http://localhost:3000`.

2. **Abrir el frontend:**
   Abre `index.html` mediante un servidor HTTP local (por ejemplo, la extensión **Live Server** en VS Code) para cargar los módulos ES6 correctamente.
├── index.html      # Estructura semántica, formulario, panel de estadísticas y plantilla
├── app.js          # Lógica de estado, LocalStorage, filtros, estadísticas y drag and drop
└── README.md       # Documentación del proyecto
└── docs/ai         # Documentación: comparativas, flujos de trabajo, prompts y reflexiones sobre el uso de IAs como Claude, ChatGPT y Cursor en el proyecto 
