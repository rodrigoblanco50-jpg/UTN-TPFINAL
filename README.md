# Canchas Basket

Trabajo final de la UTN: una aplicación web para reservar canchas de básquet.

La idea es simple: te registrás, confirmás la cuenta desde el mail que te llega, elegís una cancha, mirás qué horarios están libres ese día y reservás, eligiendo si pagás en efectivo o por transferencia. Después podés cambiar el horario, cancelar o borrar la reserva. Las canchas las cargan los administradores, que además pueden ver las reservas de todos.

El proyecto está dividido en dos partes dentro del mismo repositorio: un backend en Node con Express y MongoDB, y un frontend en React con Vite.

## Links

- Aplicación: https://utn-tpfinal-rxeb.vercel.app
- API: https://utn-tpfinal.onrender.com (estado en `/api/health`)
- Repositorio del backend: https://github.com/rodrigoblanco50-jpg/UTN-TPFINAL-backend
- Repositorio del frontend: https://github.com/rodrigoblanco50-jpg/UTN-TPFINAL-frontend

Este repositorio junta las dos partes en un solo lugar. Cada carpeta tiene además su propio README con más detalle.

Ojo: el backend está en el plan gratuito de Render, que apaga el servicio después de 15 minutos sin uso. Si la página tarda en cargar las canchas la primera vez, es eso; en unos 50 segundos se despierta.

## Qué se puede hacer

Usuarios:
- Registrarse y activar la cuenta con el link que llega por mail. El link vence a las 24 horas y se puede pedir uno nuevo.
- Iniciar y cerrar sesión. Hasta no verificar el mail no se puede entrar.

Canchas:
- Cualquiera puede ver el listado, filtrarlo (techada o descubierta, 3x3 o 5x5, solo disponibles, búsqueda por nombre o dirección) y ver el detalle con los horarios ocupados de cada día. Desde ahí mismo se puede tocar un horario libre y pasar directo a reservarlo.
- Solo un administrador puede crear, editar o eliminar canchas.

Reservas:
- Cada usuario puede crear reservas, verlas, editarlas, cancelarlas y eliminarlas, pero solo las suyas.
- Al reservar se cargan nombre, apellido, teléfono y email (el email viene precargado con el de la cuenta) y se elige cómo se paga: efectivo o transferencia. Pagando en efectivo hay un 10% de descuento. Si la cancha es gratis, no hace falta elegir cómo pagar.
- El administrador puede ver todas, filtradas por fecha o estado.

Al reservar, el sistema controla que el turno no se pise con otro, que dure entre 1 y 4 horas, que esté dentro del horario de la cancha, que no sea en el pasado y que no sea con más de 60 días de anticipación. El precio lo calcula el servidor según las horas, el precio de la cancha y el método de pago, y queda fijo aunque después cambie el precio.

## Tecnologías

Backend: Node.js (20 o superior), Express 5, MongoDB Atlas con Mongoose, jsonwebtoken, bcrypt, express-validator, nodemailer, cors, dotenv y morgan.

Frontend: React 19, Vite, React Router y Axios. Los estilos son CSS propio, sin frameworks, y la sesión se maneja con Context API.

## Cómo está organizado

```
TP-FINAL UTN/
├── backend/
│   ├── scripts/makeAdmin.js      # convierte un usuario en admin
│   ├── postman/                  # colección y environments para probar la API
│   └── src/
│       ├── server.js             # revisa las variables, conecta la BD y levanta el servidor
│       ├── app.js                # arma Express: middlewares, rutas y manejo de errores
│       ├── config/               # variables de entorno, MongoDB, CORS, nodemailer
│       ├── routes/               # endpoints y qué middlewares pasa cada uno
│       ├── controllers/          # reciben la request y devuelven la respuesta
│       ├── services/             # lógica de negocio
│       ├── repositories/         # el único lugar que toca la base de datos
│       ├── models/               # esquemas de Mongoose (User, Court, Reservation)
│       ├── middlewares/          # auth con JWT, roles, validación, 404 y errores
│       ├── validators/           # reglas de express-validator
│       └── utils/                # AppError, formato de respuestas, tokens, fechas
├── frontend/
│   ├── vercel.json               # hace que todas las rutas carguen index.html
│   └── src/
│       ├── api/                  # cliente de axios y funciones por recurso
│       ├── context/              # AuthContext, la sesión del usuario
│       ├── components/           # navbar, rutas protegidas, tarjetas, campos de formulario
│       ├── pages/                # una por pantalla
│       ├── utils/                # formatos, errores, selección de horarios y el hook useAsync
│       └── styles/index.css
```

El backend sigue una arquitectura en capas. Una petición entra por una ruta, pasa por los middlewares que correspondan (CORS, validación, autenticación, rol) y llega al controller. El controller no tiene lógica: le pasa los datos al service, que es donde están las reglas de negocio y los permisos, y el service usa el repository para leer o escribir en MongoDB.

Si algo sale mal en cualquier punto, se lanza un `AppError` con su código HTTP y lo atrapa un único `errorHandler`, que arma la respuesta. Ese mismo handler también traduce los errores de Mongoose, de JWT y los de JSON mal formado a códigos que tengan sentido.

## Modelo de datos

Hay tres colecciones:

- User: `name`, `email` (único), `password` (guardada con bcrypt y nunca se devuelve), `role` (`user` o `admin`), `isVerified`, y el token de verificación guardado como hash, con su fecha de vencimiento.
- Court: `name`, `address`, `type` (`indoor` / `outdoor`), `surface` (`parquet` / `cemento` / `sintetico`), `format` (`3x3` / `5x5`), `pricePerHour`, `openingHour`, `closingHour`, `imageUrl`, `isActive` y `createdBy`, que apunta al admin que la cargó.
- Reservation: `court` y `user` (referencias a Court y User), `date` en formato `YYYY-MM-DD`, `startHour`, `endHour`, los datos de contacto (`firstName`, `lastName`, `phone`, `email`), `notes`, `paymentMethod` (`cash` o `transfer`), `discount`, `totalPrice` (lo que se paga, ya con el descuento) y `status` (`confirmed` o `cancelled`).

Un usuario puede tener muchas reservas y una cancha también. Las relaciones se completan con `populate()` en los repositorios.

Elegí guardar la fecha como texto y las horas como números enteros para evitar problemas de zona horaria: Render corre en UTC y las canchas están en Argentina.

## Instalación

Hace falta Node.js 20 o superior y una base de MongoDB, ya sea en Atlas (tiene plan gratis) o instalada en la compu.

Clonar el repositorio:
```bash
git clone https://github.com/rodrigoblanco50-jpg/UTN-TPFINAL.git
cd UTN-TPFINAL
```

Backend:
```bash
cd backend
npm install
cp .env.example .env     # en Windows: copy .env.example .env
# completar las variables (están explicadas más abajo)
npm run dev              # queda en http://localhost:3000
```

Frontend, en otra terminal:
```bash
cd frontend
npm install
cp .env.example .env     # en Windows: copy .env.example .env
npm run dev              # queda en http://localhost:5173
```

### Crear un administrador

Por seguridad, la API no permite elegir el rol al registrarse: todos los usuarios nuevos son `user`. Para tener un admin, primero hay que registrarse y verificar el mail desde la web, y después correr:

```bash
cd backend
npm run make-admin -- tu-email@ejemplo.com
```

### Scripts

En `backend`:
- `npm run dev`: levanta el servidor y lo reinicia solo cuando cambia el código.
- `npm start`: levanta el servidor (es el que usa Render).
- `npm run make-admin -- <email>`: convierte un usuario en admin.

En `frontend`:
- `npm run dev`: servidor de desarrollo de Vite.
- `npm run build`: genera la versión de producción en `dist/`.
- `npm run lint`: revisa el código con oxlint.

## Variables de entorno

Los archivos `.env` no se suben al repositorio (están en el `.gitignore`). En cada carpeta hay un `.env.example` con todas las variables.

### Backend

| Variable | Para qué sirve | Ejemplo |
|---|---|---|
| `PORT` | Puerto del servidor. En Render no hace falta, lo pone solo. | `3000` |
| `NODE_ENV` | `development` o `production` | `development` |
| `APP_TIMEZONE` | Zona horaria para saber qué turnos ya pasaron | `America/Argentina/Buenos_Aires` |
| `MONGO_URI` | Conexión a MongoDB (obligatoria) | `mongodb+srv://usuario:clave@cluster0.xxxx.mongodb.net/canchas_basket` |
| `CORS_ORIGINS` | Desde qué páginas se acepta la API, separadas por coma | `http://localhost:5173,https://mi-app.vercel.app` |
| `JWT_SECRET` | Clave para firmar los tokens (obligatoria) | se genera con el comando de abajo |
| `JWT_EXPIRES_IN` | Cuánto dura la sesión | `1d` |
| `SMTP_HOST` | Servidor de mail | `smtp-relay.brevo.com` o `smtp.gmail.com` |
| `SMTP_PORT` | Puerto del servidor de mail (587, 465 o 2525) | `587` |
| `SMTP_USER` | Usuario SMTP | |
| `SMTP_PASS` | Clave SMTP o contraseña de aplicación | |
| `MAIL_FROM` | Remitente de los mails | `Canchas Basket <tu-mail@gmail.com>` |
| `FRONTEND_URL` | Dirección del frontend, para armar el link de verificación | `http://localhost:5173` |

Para generar un `JWT_SECRET`:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Sobre el mail: en desarrollo se puede dejar `SMTP_HOST` vacío. En ese caso se usa una cuenta de prueba de Ethereal; el mail no llega a ninguna casilla, pero el link de verificación aparece en la consola del backend, así que se puede seguir probando igual.

Con Gmail hay que activar la verificación en dos pasos y crear una contraseña de aplicación (en la cuenta de Google, Seguridad, Contraseñas de aplicaciones), que es la que va en `SMTP_PASS`. Con Brevo, el usuario y la clave están en la sección SMTP & API; la clave empieza con `xsmtpsib-`.

### Frontend

| Variable | Para qué sirve | Ejemplo |
|---|---|---|
| `VITE_API_URL` | Dirección de la API, incluyendo `/api` | `http://localhost:3000/api` |

## Despliegue

- Base de datos: un cluster gratuito de MongoDB Atlas. En la lista de IPs permitidas está `0.0.0.0/0`, porque Render no tiene una IP fija.
- Backend en Render: Web Service con Root Directory `backend`, build `npm install`, start `npm start` y health check en `/api/health`, en la instancia gratuita. Las variables son las de la tabla de arriba, con `NODE_ENV=production`.
- Frontend en Vercel: Root Directory `frontend`, preset de Vite y la variable `VITE_API_URL=https://utn-tpfinal.onrender.com/api`.

Algunas cosas que aprendí haciendo el deploy:

- `CORS_ORIGINS` en Render tiene que tener la URL exacta de Vercel, sin la barra al final. Si no, el navegador bloquea todas las peticiones. `FRONTEND_URL` también apunta a Vercel; si no, el link del mail lleva a localhost.
- El plan gratuito de Render bloquea los puertos de mail 25, 465 y 587, así que Gmail no funciona desde ahí. Por eso en producción uso Brevo por el puerto 2525. El puerto es una variable, así que no hubo que tocar el código. En Brevo hay que verificar el remitente y desactivar el bloqueo de IPs desconocidas, porque si no rechaza los envíos que salen de Render.
- `VITE_API_URL` queda metida en el código al compilar el frontend. Si se cambia, hay que volver a desplegar en Vercel.
- `vercel.json` redirige todas las rutas a `index.html`. Sin eso, abrir directamente un link como `/verify/<token>` da 404.

Cada push a `main` vuelve a desplegar Render y Vercel automáticamente.

## API

La URL base es `http://localhost:3000/api` en local y `https://utn-tpfinal.onrender.com/api` en producción.

Todas las respuestas tienen la misma forma. Si sale bien:
```json
{ "success": true, "message": "Reserva creada", "data": { } }
```
Si sale mal:
```json
{ "success": false, "message": "Datos inválidos", "errors": [ { "field": "email", "msg": "El email no es válido" } ] }
```
El campo `errors` solo aparece cuando hay errores de validación por campo.

Las rutas protegidas necesitan el token que devuelve el login, en el header:
```
Authorization: Bearer <token>
```

En las tablas, "público" es sin token, "token" es con cualquier usuario logueado, "admin" es solo administradores y "dueño" es solo quien hizo la reserva.

### Health

| Método | Ruta | Acceso | Qué hace |
|---|---|---|---|
| GET | `/health` | público | Indica si la API y la base de datos están funcionando |

### Autenticación

| Método | Ruta | Acceso | Body | Qué hace |
|---|---|---|---|---|
| POST | `/auth/register` | público | `name`, `email`, `password` | Crea el usuario y manda el mail de activación (201) |
| GET | `/auth/verify/:token` | público | | Activa la cuenta con el token del mail |
| POST | `/auth/resend-verification` | público | `email` | Manda un link nuevo. Responde lo mismo exista o no el email, para no revelar quién está registrado. |
| POST | `/auth/login` | público | `email`, `password` | Devuelve el token y los datos del usuario |
| GET | `/auth/me` | token | | Devuelve el usuario logueado |

### Canchas

| Método | Ruta | Acceso | Qué hace |
|---|---|---|---|
| GET | `/courts` | público | Lista las canchas. Filtros opcionales: `type`, `surface`, `format`, `active`, `q` |
| GET | `/courts/:id` | público | Detalle de una cancha |
| GET | `/courts/:id/availability?date=YYYY-MM-DD` | público | Horario de la cancha y turnos ocupados ese día |
| POST | `/courts` | admin | Crea una cancha (201) |
| PUT | `/courts/:id` | admin | Edita una cancha. Se pueden mandar solo los campos que cambian. |
| DELETE | `/courts/:id` | admin | Elimina una cancha. Si tiene reservas futuras confirmadas devuelve 409; en ese caso conviene desactivarla. |

Ejemplo de body para crear una cancha:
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

### Reservas

| Método | Ruta | Acceso | Qué hace |
|---|---|---|---|
| GET | `/reservations/me` | token | Mis reservas. Filtro opcional: `status` |
| GET | `/reservations` | admin | Todas las reservas. Filtros opcionales: `status`, `date` |
| GET | `/reservations/:id` | dueño o admin | Detalle de una reserva |
| POST | `/reservations` | token | Crea una reserva (201) |
| PUT | `/reservations/:id` | dueño | Edita una reserva. Se vuelven a controlar las reglas y se recalcula el precio. |
| PATCH | `/reservations/:id/cancel` | dueño | Cancela la reserva pero la deja en el historial |
| DELETE | `/reservations/:id` | dueño | Elimina la reserva |

Ejemplo de body para crear una reserva. El usuario se toma del token y el precio y el descuento los calcula el servidor, así que no hace falta mandarlos (y si se mandan, se ignoran). `paymentMethod` puede ser `cash` (10% de descuento) o `transfer`, y solo se puede omitir si la cancha es gratis:
```json
{
  "court": "<id de la cancha>",
  "date": "2026-12-20",
  "startHour": 18,
  "endHour": 20,
  "firstName": "Rodrigo",
  "lastName": "Blanco",
  "phone": "+54 11 2345-6789",
  "email": "rodrigo@mail.com",
  "paymentMethod": "cash",
  "notes": "Traemos pelota"
}
```

### Códigos de respuesta

- 200 / 201: todo bien / se creó el recurso.
- 400: datos inválidos, id mal formado, o una regla de negocio que no se cumple (horario, duración, fecha pasada, falta el método de pago). También cuando el link de verificación no sirve.
- 401: falta el token, es inválido o venció, o el email y la contraseña no coinciden.
- 403: el email no está verificado, el usuario no es admin, o la reserva es de otra persona.
- 404: no existe el recurso o la ruta.
- 409: el email ya está registrado, el turno se superpone con otro, o la cancha tiene reservas futuras.
- 502: no se pudo enviar el mail de verificación.
- 500: error inesperado. En producción no se muestran detalles.

## Postman

En la carpeta `backend/postman` están la colección (`CanchasBasket.postman_collection.json`) y dos environments, uno para local y otro para producción.

Para usarla:
1. Importar los tres archivos en Postman.
2. Elegir el environment y completar `email` y `password` con un usuario ya verificado. Para probar las canchas tiene que ser admin.
3. Ejecutar Auth > Login. El token se guarda solo en la variable `token` y el resto de los requests lo usan automáticamente.
4. Los requests de crear guardan el id en `courtId` y `reservationId`, así los siguientes ya saben con qué cancha o reserva trabajar.
5. Para probar la verificación, copiar el token del link del mail en la variable `verificationToken`.

Son 28 requests con tests, incluidos varios casos de error (400, 401, 404, 409). Se pueden correr todos en orden con el Collection Runner.

## Seguridad

- Las contraseñas se guardan con bcrypt y nunca vuelven en ninguna respuesta.
- El login devuelve un JWT firmado que vence, y se manda como Bearer token.
- El token de verificación es aleatorio, se guarda hasheado en la base y se puede usar una sola vez.
- No se puede iniciar sesión sin verificar el mail. Si el email o la contraseña están mal, el mensaje es el mismo en los dos casos, para no dar pistas.
- Todo lo que entra se valida con express-validator, y los controllers usan `matchedData()` para quedarse solo con los campos permitidos. Así nadie puede mandar, por ejemplo, otro `user` o un `totalPrice` inventado.
- Los permisos se controlan por rol (admin) y por dueño del recurso.
- CORS solo acepta las páginas configuradas.
- Las claves están solo en los `.env` y en los paneles de Render y Vercel, nunca en el repositorio.
