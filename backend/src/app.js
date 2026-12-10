import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { env } from './config/env.js';
import { corsOptions } from './config/cors.js';
import apiRoutes from './routes/index.js';
import { notFound } from './middlewares/notFound.js';
import { errorHandler } from './middlewares/errorHandler.js';

// app.js arma la aplicación Express (middlewares + rutas) SIN levantar el servidor.
// Separarlo de server.js permite probar la app de forma aislada.
const app = express();

// 1) Middlewares globales
app.use(cors(corsOptions));
app.use(express.json({ limit: '100kb' })); // parsea el body JSON
if (env.nodeEnv !== 'test') app.use(morgan('dev')); // log de cada request

// 2) Rutas de la API
app.get('/', (req, res) => res.json({ success: true, message: 'API Canchas de Básquet. Ver /api/health' }));
app.use('/api', apiRoutes);

// 3) Si no matcheó ninguna ruta -> 404, y luego el manejador central de errores
app.use(notFound);
app.use(errorHandler);

export default app;
