import { Request, Response, NextFunction } from 'express';

interface IError extends Error {
  statusCode?: number;
}

const errorHandler = (
  err: IError,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  const statusCode = err.statusCode || 500;
  const message = statusCode === 500 ? 'На сервере произошла ошибка' : err.message;

  return res.status(statusCode).json({ message });
};

export default errorHandler;
