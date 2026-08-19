import { Request, Response, NextFunction } from 'express';
import { faker } from '@faker-js/faker';
import Product from '../models/product';
import BadRequestError from '../errors/bad-request-error';

export const createOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { items, total } = req.body;

    // Проверяем, что все товары существуют и у них есть цена
    const products = await Product.find({ _id: { $in: items } });
    
    if (products.length !== items.length) {
      return next(new BadRequestError('Некоторые товары не найдены'));
    }

    let calculatedTotal = 0;
    for (const product of products) {
      if (product.price === null || product.price === undefined) {
        return next(new BadRequestError(`Товар '${product.title}' - бесценный`));
      }
      calculatedTotal += product.price;
    }

    // Проверяем соответствие суммы
    if (calculatedTotal !== total) {
      return next(new BadRequestError('Общая сумма заказа не совпадает с суммой товаров'));
    }

    // Генерируем ID заказа
    const orderId = faker.string.uuid();

    // Возвращаем успешный ответ
    return res.status(201).send({
      id: orderId,
      total: calculatedTotal,
    });

  } catch (error) {
    return next(error);
  }
};