import express from 'express';
import healthRoutes from './routes/health';
import echoRoutes from './routes/echo';
import sumRoutes from './routes/sum';
import { requestLogger } from './middleware/requestLogger';
import { errorHandler } from './middleware/errorHandler';

const app = express();

app.use(requestLogger);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(healthRoutes);
app.use(echoRoutes);
app.use(sumRoutes);

app.use('*', (_req, res) => {
  res.status(404).json({
    error: {
      message: 'Not Found',
    },
  });
});

app.use(errorHandler);

export default app;
