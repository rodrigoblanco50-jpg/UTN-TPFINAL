# Canchas Basket - Frontend

Aplicación web del trabajo final de la UTN para reservar canchas de básquet. Está hecha con React y Vite, y consume la API del backend.

El backend (la API) está en otro repositorio: https://github.com/rodrigoblanco50-jpg/UTN-TPFINAL-backend

## Links

- Aplicación: https://utn-tpfinal-rxeb.vercel.app
- API que consume: https://utn-tpfinal.onrender.com/api

Ojo: la API está en el plan gratuito de Render, que se apaga después de 15 minutos sin uso. Si la primera vez tardan en aparecer las canchas, es eso; en unos 50 segundos se despierta.

## Qué se puede hacer

- Registrarse, activar la cuenta con el link que llega por mail e iniciar sesión. Si el link venció, se puede pedir uno nuevo.
- Ver las canchas, filtrarlas (techada o descubierta, 3x3 o 5x5, solo disponibles, búsqueda por nombre o dirección) y entrar a cada una para ver los horarios libres de cualquier día.
- Reservar: se toca un horario libre (y otro posterior si se quiere más de una hora) y aparece al costado un resumen con el total, el teléfono, el email precargado y el método de pago. En efectivo se aplica un 10% de descuento.
- Ver mis reservas (próximas y pasadas), editarlas, cancelarlas o eliminarlas.
- Si el usuario es administrador: crear, editar y eliminar canchas, y ver las reservas de todos.

## Tecnologías

React 19, Vite, React Router y Axios. Los estilos son CSS propio, sin frameworks, y la sesión se maneja con Context API.

## Pantallas

| Ruta | Pantalla | Acceso |
|---|---|---|
| `/` | Inicio | público |
| `/register` | Registro | público |
| `/login` | Iniciar sesión | público |
| `/check-email` | "Revisá tu email" después de registrarse | público |
| `/verify/:token` | Activación de la cuenta (link del mail) | público |
| `/courts` | Listado de canchas con filtros | público |
| `/courts/:id` | Detalle de la cancha y disponibilidad | público |
| `/reservations` | Mis reservas | con sesión |
| `/reservations/new` | Nueva reserva | con sesión |
| `/reservations/:id` | Detalle de una reserva | con sesión |
| `/reservations/:id/edit` | Editar reserva | con sesión |
| `/courts/new`, `/courts/:id/edit` | Crear y editar canchas | admin |
| `/admin/reservations` | Todas las reservas | admin |

Si alguien entra a una pantalla que necesita sesión sin estar logueado, lo manda al login y después lo devuelve a donde quería ir (por ejemplo, a la reserva con el horario que ya había elegido).

## Cómo está organizado

```
├── public/                   # favicon e imágenes (fondos y fotos)
├── vercel.json               # hace que todas las rutas carguen index.html
└── src/
    ├── main.jsx              # punto de entrada: router y AuthProvider
    ├── App.jsx               # definición de las rutas
    ├── api/                  # cliente de axios y funciones por recurso (auth, canchas, reservas)
    ├── context/              # AuthContext, la sesión del usuario
    ├── components/           # navbar, rutas protegidas, tarjetas, grilla de horarios, campos de formulario
    ├── pages/                # una por pantalla
    ├── utils/                # formatos, errores, selección de horarios y el hook useAsync
    └── styles/index.css      # todos los estilos
```

Algunas decisiones:

- Todas las llamadas a la API pasan por una instancia de axios (`src/api/client.js`). Un interceptor le agrega el token a cada petición, y otro detecta cuando la API responde 401 (token vencido o inválido): borra la sesión y manda al login.
- El token se guarda en `localStorage`, así la sesión sigue aunque se recargue la página. Al abrir la app se valida contra `/auth/me`.
- `ProtectedRoute` envuelve las rutas que necesitan sesión, y con `adminOnly` las que son solo para administradores.
- Cada pantalla muestra un indicador mientras carga y un mensaje claro si algo falla, con la opción de reintentar.
- El diseño es responsive, probado desde 320 px (celular) hasta 2000 px.
- El precio final lo calcula siempre la API. El frontend muestra el mismo cálculo para que se vea el total antes de confirmar.

## Instalación

Hace falta Node.js 20 o superior y tener la API corriendo (en local o la de Render).

```bash
git clone https://github.com/rodrigoblanco50-jpg/UTN-TPFINAL-frontend.git
cd UTN-TPFINAL-frontend
npm install
cp .env.example .env     # en Windows: copy .env.example .env
npm run dev              # queda en http://localhost:5173
```

Scripts:
- `npm run dev`: servidor de desarrollo de Vite.
- `npm run build`: genera la versión de producción en `dist/`.
- `npm run preview`: sirve el build para probarlo.
- `npm run lint`: revisa el código con oxlint.

## Variables de entorno

| Variable | Para qué sirve | Ejemplo |
|---|---|---|
| `VITE_API_URL` | Dirección de la API, incluyendo `/api` | `http://localhost:3000/api` |

El `.env` no se sube al repositorio. Si la API corre en local, en su `CORS_ORIGINS` tiene que estar `http://localhost:5173`.

## Despliegue

Está en Vercel con el preset de Vite y la variable `VITE_API_URL=https://utn-tpfinal.onrender.com/api`.

Dos cosas a tener en cuenta:

- `VITE_API_URL` queda metida en el código al compilar. Si se cambia, hay que volver a desplegar.
- `vercel.json` redirige todas las rutas a `index.html`. Sin eso, abrir directamente un link como `/verify/<token>` (el que llega por mail) da 404, porque esa ruta la maneja React y no existe como archivo.

Cada push a `main` vuelve a desplegar automáticamente.
