import express from 'express';
import cors from 'cors';
import path from 'path';
import mongoose from 'mongoose';
import { config } from './config';
import productRouter from './routes/product';
import orderRouter from './routes/order';
import errorHandler from './middlewares/error-handler';
import { requestLogger, errorLogger } from './middlewares/logger';
import NotFoundError from './errors/not-found-error';
import { errors as celebrateErrors } from 'celebrate';

const app = express();
const { PORT, DB_ADDRESS } = config;

// middlewares
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// request logger
app.use(requestLogger);

// routes
app.use('/product', productRouter);
app.use('/order', orderRouter);

// non-existent routes handler
app.use('*', (_req, _res, next) => {
  next(new NotFoundError('Запрашиваемый маршрут не найден'));
});

// celebrate error handler
app.use(celebrateErrors());

// error logger
app.use(errorLogger);

// centralized error handler
app.use(errorHandler);

// connecting database and starting server
const start = async () => {
  try {
    await mongoose.connect(DB_ADDRESS);
    console.log('MongoDB connected');
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
     console.log('Connection failed:', error);
  }
};

start();