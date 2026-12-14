```markdown
# Herramientas del ecosistema Backend y APIs

En el desarrollo profesional de APIs REST y aplicaciones cliente-servidor se utilizan herramientas especializadas para consumir, probar, documentar y monitorizar servicios.

## 1. Axios
**Qué es:** Una librería cliente HTTP basada en *Promesas* para JavaScript (funciona tanto en el navegador como en Node.js).

**Por qué se usa:**
- Simplifica las peticiones HTTP (`axios.get`, `axios.post`, etc.) respecto a `fetch` en configuraciones complejas.
- Transforma automáticamente las respuestas a JSON sin necesidad de llamar a `.json()`.
- Lanza errores automáticamente ante códigos HTTP `4xx` o `5xx` (en `fetch` hay que comprobar `response.ok` manualmente).
- Permite definir **interceptores** globales para añadir tokens de autenticación, cabeceras o gestionar errores de red de forma centralizada.

## 2. Postman
**Qué es:** Una plataforma y aplicación de escritorio/web para diseñar, probar y depurar APIs HTTP/REST.

**Por qué se usa:**
- Permite enviar peticiones `GET`, `POST`, `PUT`, `PATCH` o `DELETE` con cabeceras y cuerpos JSON sin tener que programar un frontend previo.
- Facilita la inspección de códigos de estado (`200`, `201`, `400`, `404`, `500`), tiempos de respuesta y cabeceras.
- Permite guardar colecciones de endpoints y entornos (`local`, `producción`) para compartirlas con el equipo y automatizar pruebas.

## 3. Sentry
**Qué es:** Una plataforma de monitorización y seguimiento de errores (*Error Tracking*) en tiempo real para aplicaciones frontend y backend.

**Por qué se usa:**
- Captura automáticamente excepciones no controladas y errores `500` en producción, enviando alertas al equipo.
- Registra el contexto completo del fallo: *stack trace* (línea exacta donde falló), navegador/sistema operativo del usuario, petición HTTP y variables implicadas.
- Permite detectar y corregir problemas que ocurren a los usuarios reales antes de que los reporten.

## 4. Swagger (OpenAPI)
**Qué es:** Un conjunto de herramientas basadas en la especificación **OpenAPI** para diseñar, documentar y probar APIs REST.

**Por qué se usa:**
- Genera documentación interactiva en el navegador (Swagger UI) a partir de la definición de los endpoints, parámetros, esquemas JSON y códigos de respuesta.
- Sirve como "contrato" único entre el equipo de backend y el de frontend, evitando malentendidos sobre qué datos espera o devuelve cada ruta.
- Permite probar los endpoints directamente desde la propia web de documentación.
