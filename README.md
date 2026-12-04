# Proyecto Final DevOps — ITLA 2026-C-3

## Aplicación de gestión de tareas con integración y entrega continua (CI/CD)

Este proyecto consiste en una aplicación web de gestión de tareas desarrollada con Node.js y Express, utilizando SQLite como sistema de persistencia. Su infraestructura integra herramientas y prácticas DevOps para automatizar pruebas, análisis de código, construcción de contenedores, publicación de imágenes y monitoreo.

El objetivo es implementar un flujo de trabajo CI/CD utilizando herramientas gratuitas y demostrar cómo una aplicación puede desarrollarse, probarse, empaquetarse y desplegarse de manera automatizada.

---

## 1. Tecnologías utilizadas

| Tecnología | Utilización |
|---|---|
| Node.js | Entorno de ejecución del backend |
| Express | Desarrollo de la API REST |
| SQLite | Almacenamiento persistente de tareas |
| HTML, CSS y JavaScript | Desarrollo del frontend |
| Jest | Pruebas automatizadas |
| Supertest | Pruebas de endpoints HTTP |
| ESLint | Análisis estático del código |
| Docker | Contenerización de la aplicación |
| Docker Hub / GHCR | No se utiliza Docker Hub; las imágenes se publican en GitHub Container Registry |
| Git y GitHub | Control de versiones y alojamiento del proyecto |
| GitHub Actions | Automatización del pipeline CI/CD |
| GitHub Pages | Publicación del frontend |

---

## 2. Requisitos previos

Para ejecutar el proyecto se necesitan las siguientes herramientas:

- Node.js 20 o superior.
- npm.
- Git.
- Docker Desktop.
- Cuenta de GitHub.

---

## 3. Instalación y ejecución local

### Clonar el repositorio

```bash
git clone https://github.com/ESDE06/practica-final-devops-itla.git
```

Entrar en la carpeta del proyecto:

```bash
cd practica-final-devops-itla
```

Instalar las dependencias:

```bash
npm install
```

Ejecutar el análisis estático:

```bash
npm run lint
```

Ejecutar las pruebas automatizadas:

```bash
npm test
```

Iniciar el servidor:

```bash
npm start
```

La aplicación estará disponible en:

```text
http://localhost:3000
```

---

## 4. Funcionalidades de la aplicación

La aplicación permite gestionar tareas mediante una interfaz web y una API REST.

### Endpoints disponibles

| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/health` | Verifica el estado del servidor |
| GET | `/metrics` | Consulta las métricas de la aplicación |
| GET | `/api/tareas` | Obtiene todas las tareas |
| POST | `/api/tareas` | Registra una nueva tarea |
| PATCH | `/api/tareas/:id` | Actualiza el estado de una tarea |

### Base de datos

Se implementó SQLite para almacenar las tareas de forma persistente.

La tabla utilizada es `tareas` y contiene los siguientes campos:

- `id`: identificador único de la tarea.
- `titulo`: descripción de la tarea.
- `completada`: indica si la tarea está completada.

La información se conserva aunque se detenga o reinicie el servidor.

---

## 5. Pruebas automatizadas

Se utilizó Jest junto con Supertest para verificar el funcionamiento de la aplicación y sus endpoints.

Actualmente el proyecto cuenta con **10 pruebas automatizadas**.

Las pruebas verifican:

- Estado del servidor.
- Consulta de tareas.
- Creación de tareas.
- Validación de títulos.
- Rechazo de datos inválidos.
- Actualización del estado de las tareas.
- Persistencia de los datos.
- Funcionamiento de las métricas.
- Registro de alertas en los logs.

### Cobertura de código

Los resultados obtenidos localmente fueron:

| Métrica | Resultado | Umbral mínimo |
|---|---:|---:|
| Statements | 98.33% | 80% |
| Branches | 86.20% | 70% |
| Functions | 100% | 80% |
| Lines | 100% | 80% |

Estos resultados superan los umbrales mínimos configurados en Jest.

Para ejecutar las pruebas:

```bash
npm test
```

---

## 6. Análisis estático con ESLint

Se implementó ESLint para identificar problemas de código y mantener buenas prácticas de programación.

El análisis se ejecuta mediante:

```bash
npm run lint
```

Este proceso forma parte del pipeline y debe completarse correctamente antes de continuar con las siguientes etapas.

---

## 7. Contenerización con Docker

Se creó un Dockerfile para empaquetar la aplicación en una imagen utilizando Node.js 20 Alpine.

La configuración contempla:

- Instalación de dependencias de producción.
- Ejecución de la aplicación dentro del contenedor.
- Uso de un usuario sin privilegios administrativos.
- Directorio para almacenar la base de datos.
- Volumen persistente para conservar la información.

### Construir la imagen localmente

```bash
docker build -t proyecto-devops .
```

### Ejecutar el contenedor

```bash
docker run -d --name proyecto-devops -p 3000:3000 -v proyecto-devops-data:/app/data proyecto-devops
```

### Consultar los contenedores activos

```bash
docker ps
```

### Consultar los logs

```bash
docker logs proyecto-devops
```

### Detener el contenedor

```bash
docker stop proyecto-devops
```

### Eliminar el contenedor

```bash
docker rm proyecto-devops
```

El volumen `proyecto-devops-data` permite conservar los datos de SQLite aunque se elimine y vuelva a crear el contenedor.

---

## 8. Pipeline CI/CD con GitHub Actions

Se implementó un pipeline automatizado utilizando GitHub Actions, definido en:

```text
.github/workflows/ci.yml
```

El pipeline se ejecuta cuando se realizan cambios en el repositorio.

### Etapas del pipeline

**1. Checkout del repositorio**

Obtiene el código fuente desde GitHub para iniciar el proceso.

**2. Configuración de Node.js**

Prepara el entorno de ejecución utilizando Node.js 20.

**3. Instalación de dependencias**

Ejecuta la instalación de los paquetes necesarios para el proyecto.

**4. Análisis estático**

Ejecuta ESLint para verificar la calidad del código.

**5. Pruebas automatizadas**

Ejecuta Jest y comprueba que las pruebas se completen correctamente.

**6. Construcción de Docker**

Construye la imagen de la aplicación para comprobar que puede empaquetarse correctamente.

**7. Publicación en GitHub Container Registry**

Cuando el pipeline se ejecuta correctamente en la rama `main`, publica la imagen Docker en GHCR utilizando `GITHUB_TOKEN`.

La imagen se publica con las etiquetas `latest` y el identificador del commit.

**8. Despliegue en GitHub Pages**

El workflow también incluye el despliegue del frontend mediante GitHub Pages.

### Repositorio del proyecto

https://github.com/ESDE06/practica-final-devops-itla

### Imagen Docker publicada

```text
ghcr.io/esde06/practica-final-devops-itla:latest
```

---

## 9. Publicación y ejecución desde GHCR

La imagen del proyecto se encuentra publicada en GitHub Container Registry.

Para descargarla:

```bash
docker pull ghcr.io/esde06/practica-final-devops-itla:latest
```

Para ejecutarla:

```bash
docker run -d --name proyecto-devops -p 3000:3000 -v proyecto-devops-data:/app/data ghcr.io/esde06/practica-final-devops-itla:latest
```

Para comprobar que funciona, acceder a:

```text
http://localhost:3000
```

También se puede verificar el estado del servidor:

```text
http://localhost:3000/health
```

La descarga y ejecución de la imagen publicada fueron comprobadas correctamente.

---

## 10. Monitoreo, métricas y alertas

Se implementó un sistema básico de monitoreo para observar el comportamiento de la aplicación.

### Endpoint de salud

```text
GET /health
```

Permite verificar que el servidor se encuentra funcionando correctamente.

### Endpoint de métricas

```text
GET /metrics
```

Proporciona información sobre:

- Cantidad de solicitudes recibidas.
- Cantidad de respuestas HTTP con errores.
- Cantidad de tareas almacenadas.
- Tiempo de actividad del servidor.

### Logs estructurados

La aplicación registra eventos utilizando formato JSON.

Cada registro incluye información como:

- Nivel del evento.
- Mensaje.
- Método HTTP.
- Ruta solicitada.
- Código de respuesta.
- Tiempo de procesamiento.

### Sistema de alertas

Se configuró una alerta cuando una solicitud genera una respuesta HTTP con código 400 o superior.

Estos eventos se identifican mediante el nivel `alerta` en los logs y también incrementan el contador de errores de `/metrics`.

Para consultar los registros:

```bash
docker logs proyecto-devops
```

---

## 11. Seguridad y buenas prácticas

Durante el desarrollo se aplicaron las siguientes medidas:

- Uso de variables de entorno cuando corresponde.
- Exclusión de archivos sensibles mediante `.gitignore`.
- Exclusión de la base de datos local del repositorio.
- Ejecución del contenedor con un usuario sin privilegios administrativos.
- Uso de volúmenes para persistencia de datos.
- Uso de `GITHUB_TOKEN` para publicar imágenes en GHCR.
- Análisis estático del código mediante ESLint.

---

## 12. Problemas encontrados y soluciones

Durante la implementación se presentaron diferentes inconvenientes técnicos:

- **Configuración de Docker:** se corrigieron problemas relacionados con el motor de Docker Desktop y la ejecución de contenedores.
- **Persistencia de datos:** se configuraron volúmenes para evitar la pérdida de información al eliminar los contenedores.
- **Pruebas automatizadas:** se ajustaron las pruebas y la configuración de ESLint para reconocer correctamente las funciones de Jest.
- **Pipeline CI/CD:** se corrigieron errores de configuración hasta conseguir que GitHub Actions completara todos los trabajos correctamente.
- **Publicación de imágenes:** se configuraron los permisos necesarios para publicar imágenes en GHCR.
- **Verificación del despliegue:** se descargó y ejecutó la imagen publicada para comprobar que la aplicación y el endpoint `/health` funcionaran correctamente.

---

## 13. Lecciones aprendidas

La realización de este proyecto permitió comprender la importancia de automatizar los procesos de desarrollo y despliegue.

Se adquirieron conocimientos prácticos sobre:

- Integración y entrega continua.
- Automatización de pruebas.
- Análisis estático del código.
- Persistencia de datos.
- Contenerización de aplicaciones.
- Publicación de imágenes Docker.
- Configuración de pipelines con GitHub Actions.
- Monitoreo mediante métricas y logs.
- Identificación y solución de errores durante el desarrollo.

Se comprobó que un flujo DevOps permite mejorar la calidad del software, detectar errores antes de publicar cambios y facilitar la distribución de aplicaciones.

---

## 14. Conclusión

El proyecto permitió implementar un flujo DevOps funcional utilizando herramientas gratuitas.

La aplicación cuenta con persistencia mediante SQLite, pruebas automatizadas, análisis estático, contenerización con Docker, monitoreo, métricas, alertas y publicación automatizada de imágenes mediante GitHub Actions y GitHub Container Registry.

Finalmente, se comprobó que la imagen publicada puede descargarse y ejecutarse correctamente, verificando el funcionamiento de la aplicación y su endpoint de salud.
