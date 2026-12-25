import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { appConfig } from './config/app.config.js';
import { PUBLIC_DIR, VIEWS_DIR } from './config/paths.js';
import apiRoutes from './routes/api.routes.js';
import webRoutes from './routes/web.routes.js';

const app = express();

// Security middleware
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    hsts:
      appConfig.nodeEnv === 'production'
        ? {
            maxAge: 31536000,
            includeSubDomains: true,
          }
        : false,
  }),
);

// CORS configuration
app.use(
  cors({
    origin: appConfig.corsOrigin,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  }),
);

// HTTP request logging
if (appConfig.nodeEnv === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// EJS configuration
app.set('view engine', 'ejs');
app.set('views', VIEWS_DIR);

// Static files
app.use(express.static(PUBLIC_DIR));

// Routes
app.use('/api', apiRoutes);
app.use('/', webRoutes);

export default app;
