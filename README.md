# 🏀 Canchas Basket

Aplicación web full stack para **reservar canchas de básquet**. Los usuarios se registran, verifican su cuenta por mail, consultan las canchas con su disponibilidad horaria y gestionan sus reservas. Los administradores dan de alta, editan y eliminan canchas y ven todas las reservas.

Trabajo Final · UTN

## 🔗 Despliegue

| Parte | URL |
|---|---|
| Frontend (Vercel) | https://utn-tpfinal-rxeb.vercel.app |
| Backend (Render) | https://utn-tpfinal.onrender.com |
| Health check | https://utn-tpfinal.onrender.com/api/health |
| Repositorio | https://github.com/rodrigoblanco50-jpg/UTN-TPFINAL |

> El backend en el plan gratuito de Render se "duerme" tras 15 minutos sin uso: la primera petición puede tardar ~50 segundos.

---

## ✨ Funcionalidades

- **Usuarios:** registro, verificación de email con link de activación (vence en 24 h, se puede reenviar), login con JWT y logout.
- **Roles:** `user` (reserva canchas) y `admin` (además administra canchas y ve todas las reservas).
- **Canchas (entidad relacionada):** CRUD completo, filtros (tipo, formato, superficie, disponibles, búsqueda por texto) y grilla de disponibilidad por día.
- **Reservas (entidad principal):** CRUD completo + cancelación. Cada usuario solo ve, edita, cancela y elimina las propias.
- **Reglas de negocio:** sin superposición de turnos, duración de 1 a 4 h, dentro del horario de la cancha, no en el pasado, hasta 60 días de anticipación, precio calculado por el servidor.
- **UI responsiva** de 320 px a 2000 px, con estados de carga, error y vacío.

## 🛠️ Tecnologías

| Backend | Frontend |
|---|---|
| Node.js 20+ · Express 5 | React 19 · Vite |
| MongoDB Atlas · Mongoose | React Router |
| JSON Web Token (jsonwebtoken) | Axios (con interceptores) |
| bcrypt | CSS propio (sin frameworks) |
| express-validator | Context API para la sesión |
| nodemailer (Gmail / Brevo SMTP) | |
| cors · dotenv · morgan | |

## 📁 Estructura

```
TP-FINAL UTN/
├── backend/
│   ├── scripts/makeAdmin.js      # promueve un usuario a admin
│   └── src/
│       ├── server.js             # valida el entorno, conecta la BD y levanta el servidor
│       ├── app.js                # Express: middlewares, rutas y manejo de errores
│       ├── config/               # env, conexión a MongoDB, CORS, nodemailer
│       ├── routes/               # definen endpoints y su cadena de middlewares
│       ├── controllers/          # solo request/response
│       ├── services/             # lógica de negocio
│       ├── repositories/         # ÚNICO acceso a la base de datos
│       ├── models/               # esquemas de Mongoose (User, Court, Reservation)
│       ├── middlewares/          # auth JWT, roles, validación, 404, errorHandler
│       ├── validators/           # reglas de express-validator
│       └── utils/                # AppError, respuestas, tokens, fechas
├── frontend/
│   ├── vercel.json               # redirige todas las rutas a index.html (SPA)
│   └── src/
│       ├── api/                  # cliente axios + funciones por recurso
│       ├── context/              # AuthContext (sesión)
│       ├── components/           # Navbar, ProtectedRoute, cards, formularios...
│       ├── pages/                # una por pantalla
│       ├── utils/                # formato, errores, hook useAsync
│       └── styles/index.css
└── postman/                      # colección y environments
```

### Arquitectura en capas (backend)

```
request → route → [middlewares: CORS · validación · auth JWT · rol] → controller → service → repository → MongoDB
                                                                             ↓ (throw AppError)
                                                                        errorHandler → respuesta JSON
```

- **controllers:** leen la request, llaman al service y responden. No tienen lógica.
- **services:** reglas de negocio y permisos (superposición, dueño de la reserva, etc.).
- **repositories:** el único lugar que usa los modelos de Mongoose.
- **errorHandler:** todo error termina ahí. Los errores esperados son `AppError` con su código HTTP; también traduce errores de Mongoose, JWT y JSON mal formado.

## 🗃️ Modelo de datos

```
User 1 ──── N Reservation N ──── 1 Court
  │                                  │
  └──────────── 1 ── N (createdBy) ──┘
```

| Modelo | Campos principales |
|---|---|
| **User** | `name`, `email` (único), `password` (hash bcrypt, oculto), `role` (`user`/`admin`), `isVerified`, `verificationToken` (hash SHA-256) + `verificationTokenExpires` |
| **Court** | `name`, `address`, `type` (`indoor`/`outdoor`), `surface` (`parquet`/`cemento`/`sintetico`), `format` (`3x3`/`5x5`), `pricePerHour`, `openingHour`, `closingHour`, `imageUrl`, `isActive`, `createdBy` → User |
| **Reservation** | `court` → Court, `user` → User, `date` (`YYYY-MM-DD`), `startHour`, `endHour`, `players`, `notes`, `totalPrice`, `status` (`confirmed`/`cancelled`) |

Las relaciones se resuelven con `populate()` en los repositorios.

---

## 🚀 Instalación y ejecución local

### Requisitos
- Node.js 20 o superior
- Una base MongoDB: **MongoDB Atlas** (gratis) o MongoDB instalado localmente

### 1. Clonar
```bash
git clone <URL-DEL-REPO>
cd "TP-FINAL UTN"
```

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env     # en Windows: copy .env.example .env
# completar las variables (ver tabla abajo)
npm run dev              # http://localhost:3000
```

### 3. Frontend (en otra terminal)
```bash
cd frontend
npm install
cp .env.example .env     # en Windows: copy .env.example .env
npm run dev              # http://localhost:5173
```

### 4. Crear un administrador
Registrate desde la web, verificá el email y luego:
```bash
cd backend
npm run make-admin -- tu-email@ejemplo.com
```
> Por seguridad, el rol admin **nunca** se puede asignar desde la API: el registro siempre crea usuarios `user`.

### Scripts

| Carpeta | Comando | Descripción |
|---|---|---|
| backend | `npm run dev` | servidor con recarga automática (`node --watch`) |
| backend | `npm start` | servidor en modo producción |
| backend | `npm run make-admin -- <email>` | promueve un usuario a admin |
| frontend | `npm run dev` | servidor de desarrollo de Vite |
| frontend | `npm run build` | build de producción en `dist/` |
| frontend | `npm run lint` | linter (oxlint) |

## 🔐 Variables de entorno

Nunca se sube el `.env` al repositorio (está en `.gitignore`). Los archivos `.env.example` documentan cada variable.

### Backend (`backend/.env`)

| Variable | Obligatoria | Descripción | Ejemplo |
|---|---|---|---|
| `PORT` | no | Puerto del servidor (Render lo define solo) | `3000` |
| `NODE_ENV` | no | `development` o `production` | `development` |
| `APP_TIMEZONE` | no | Zona horaria para validar fechas/horas | `America/Argentina/Buenos_Aires` |
| `MONGO_URI` | **sí** | Connection string de MongoDB | `mongodb+srv://usuario:clave@cluster0.xxxx.mongodb.net/canchas_basket` |
| `CORS_ORIGINS` | sí | Orígenes permitidos, separados por coma | `http://localhost:5173,https://mi-app.vercel.app` |
| `JWT_SECRET` | **sí** | Clave para firmar los tokens | generar con el comando de abajo |
| `JWT_EXPIRES_IN` | no | Duración del token | `1d` |
| `SMTP_HOST` | sí en producción | Servidor SMTP | `smtp.gmail.com` / `smtp-relay.brevo.com` |
| `SMTP_PORT` | no | Puerto SMTP (587, 465 o 2525) | `587` |
| `SMTP_USER` | sí en producción | Usuario SMTP | tu Gmail / login de Brevo |
| `SMTP_PASS` | sí en producción | Contraseña de aplicación / SMTP key | — |
| `MAIL_FROM` | no | Remitente de los mails | `"Canchas Basket <tu-mail@gmail.com>"` |
| `FRONTEND_URL` | sí | URL del frontend (para el link de verificación) | `http://localhost:5173` |

Generar un `JWT_SECRET` seguro:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

**Mail en desarrollo:** si `SMTP_HOST` queda vacío, se usa una cuenta de prueba de [Ethereal](https://ethereal.email): el mail no llega a una casilla real, pero el link de verificación se imprime en la consola del backend.

**Gmail:** activá la verificación en 2 pasos y creá una *contraseña de aplicación* (Cuenta de Google → Seguridad → Contraseñas de aplicaciones). Usala en `SMTP_PASS`.
**Brevo:** `SMTP_HOST=smtp-relay.brevo.com`, usuario y SMTP key desde *SMTP & API*. Si el hosting bloquea el 587, usá `SMTP_PORT=2525`.

### Frontend (`frontend/.env`)

| Variable | Descripción | Ejemplo |
|---|---|---|
| `VITE_API_URL` | URL base de la API (incluye `/api`) | `http://localhost:3000/api` |

## ☁️ Despliegue

| Servicio | Configuración |
|---|---|
| **MongoDB Atlas** | Cluster M0 gratuito. En *IP Access List* se permite `0.0.0.0/0`, porque Render no tiene IP fija. |
| **Render** (backend) | Web Service · Root Directory `backend` · Build `npm install` · Start `npm start` · Health check `/api/health` · instancia Free. Variables: las de la tabla del backend con `NODE_ENV=production`. |
| **Vercel** (frontend) | Root Directory `frontend` · preset Vite · variable `VITE_API_URL=https://utn-tpfinal.onrender.com/api`. `vercel.json` redirige todas las rutas a `index.html` para que funcionen los links directos (ej. `/verify/:token`). |

- **CORS:** `CORS_ORIGINS` en Render incluye la URL de Vercel (sin `/` final). `FRONTEND_URL` también apunta a Vercel para que el link del mail abra la app desplegada.
- **Mail:** el plan gratuito de Render bloquea los puertos SMTP 25, 465 y 587, por eso en producción se usa **Brevo por el puerto 2525** (`SMTP_PORT` es configurable). El remitente de `MAIL_FROM` debe estar verificado en Brevo.
- **`VITE_API_URL`** se incrusta al compilar: si cambia, hay que redesplegar el frontend.
- Cada `git push` a `main` redespliega automáticamente Render y Vercel.

---

## 📡 API

URL base: `http://localhost:3000/api` (local) · `https://utn-tpfinal.onrender.com/api` (producción)

### Formato de respuesta

```jsonc
// Éxito
{ "success": true, "message": "Reserva creada", "data": { ... } }

// Error
{ "success": false, "message": "Datos inválidos", "errors": [ { "field": "email", "msg": "El email no es válido" } ] }
```

### Autenticación
Las rutas marcadas con 🔒 requieren el header:
```
Authorization: Bearer <token>
```
El token se obtiene en `POST /auth/login` y vence según `JWT_EXPIRES_IN`.

### Endpoints

#### Health
| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/health` | público | Estado de la API y de la conexión a la BD |

#### Auth
| Método | Ruta | Acceso | Body | Descripción |
|---|---|---|---|---|
| POST | `/auth/register` | público | `name, email, password` | Crea el usuario y envía el mail de activación → **201** |
| GET | `/auth/verify/:token` | público | — | Activa la cuenta con el token del mail |
| POST | `/auth/resend-verification` | público | `email` | Reenvía el link (respuesta neutra) |
| POST | `/auth/login` | público | `email, password` | Devuelve `{ token, user }` |
| GET | `/auth/me` | 🔒 | — | Usuario del token |

#### Canchas
| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/courts` | público | Listado. Query opcional: `type`, `surface`, `format`, `active`, `q` |
| GET | `/courts/:id` | público | Detalle (con `createdBy` populado) |
| GET | `/courts/:id/availability?date=YYYY-MM-DD` | público | Horario de la cancha y rangos ocupados del día |
| POST | `/courts` | 🔒 admin | Crear → **201** |
| PUT | `/courts/:id` | 🔒 admin | Editar (campos opcionales) |
| DELETE | `/courts/:id` | 🔒 admin | Eliminar (**409** si tiene reservas futuras confirmadas) |

Body de cancha:
```json
{
  "name": "Club Norte - Cancha 1",
  "address": "Av. Siempreviva 742, CABA",
  "type": "indoor",
  "surface": "parquet",
  "format": "5x5",
  "pricePerHour": 18000,
  "openingHour": 8,
  "closingHour": 23,
  "imageUrl": "https://...",
  "isActive": true
}
```

#### Reservas
| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/reservations/me` | 🔒 | Mis reservas. Query opcional: `status` |
| GET | `/reservations` | 🔒 admin | Todas. Query opcional: `status`, `date` |
| GET | `/reservations/:id` | 🔒 dueño o admin | Detalle (con `court` y `user` populados) |
| POST | `/reservations` | 🔒 | Crear → **201** |
| PUT | `/reservations/:id` | 🔒 dueño | Editar (revalida reglas y recalcula precio) |
| PATCH | `/reservations/:id/cancel` | 🔒 dueño | Cancelar (conserva el historial) |
| DELETE | `/reservations/:id` | 🔒 dueño | Eliminar definitivamente |

Body de reserva (el usuario sale del token y el precio lo calcula el servidor):
```json
{
  "court": "<id de la cancha>",
  "date": "2026-12-20",
  "startHour": 18,
  "endHour": 20,
  "players": 10,
  "notes": "Traemos pelota"
}
```

### Códigos HTTP

| Código | Cuándo |
|---|---|
| 200 / 201 | OK / recurso creado |
| 400 | Validación fallida, id mal formado, regla de negocio (horario, duración, fecha pasada), link de verificación inválido |
| 401 | Falta el token, token inválido o vencido, credenciales incorrectas |
| 403 | Email sin verificar, no es admin, o el recurso es de otro usuario |
| 404 | Recurso o ruta inexistente |
| 409 | Email ya registrado, turno superpuesto, cancha con reservas futuras |
| 502 | No se pudo enviar el mail de verificación |
| 500 | Error interno (sin detalles en producción) |

## 🧪 Postman

En la carpeta [`postman/`](postman/):

- `CanchasBasket.postman_collection.json`: 28 requests organizados en carpetas, con tests automáticos.
- `CanchasBasket-Local.postman_environment.json` y `CanchasBasket-Produccion.postman_environment.json`.

**Uso**
1. Importá la colección y los environments (*Import* → arrastrar los archivos).
2. Elegí el environment y completá `email` y `password` con un usuario verificado (admin para probar canchas).
3. Ejecutá **Auth → Login**: el token se guarda solo en la variable `token`, y toda la colección lo envía como `Bearer {{token}}`.
4. Los requests "Crear" guardan `courtId` y `reservationId` para los siguientes.
5. Para probar la verificación, copiá el token del link del mail en la variable `verificationToken`.

Con el **Collection Runner** se puede ejecutar todo en orden; incluye casos de error (400, 401, 404, 409).

## 🔒 Seguridad

- Contraseñas hasheadas con **bcrypt**; nunca se devuelven en las respuestas.
- **JWT** firmado con expiración, enviado como Bearer token.
- Token de verificación aleatorio (`crypto`), guardado **hasheado** y de un solo uso.
- Login bloqueado hasta verificar el email; mensaje genérico ante credenciales incorrectas.
- Validación de todo input con express-validator; `matchedData()` descarta campos no permitidos (evita *mass assignment*).
- Autorización por rol (admin) y por propiedad del recurso (dueño de la reserva).
- CORS restringido a los orígenes configurados.
- Variables sensibles solo en `.env` (fuera del repositorio).
