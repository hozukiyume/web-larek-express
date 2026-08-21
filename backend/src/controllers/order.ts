import { Request, Response, NextFunction } from 'express';
import { faker } from '@faker-js/faker';
import Product from '../models/product';
import BadRequestError from '../errors/bad-request-error';

const createOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { items, total } = req.body as { items: string[]; total: number };

    if (!items || items.length === 0) {
      return next(new BadRequestError('Корзина не может быть пустой'));
    }

    const ids = [...new Set(items)];
    const products = await Product.find({ _id: { $in: ids } });

    if (products.length !== ids.length) {
      return next(new BadRequestError('Некоторые товары не найдены'));
    }

    const productMap = new Map(
      products.map((product) => [String(product._id), product]),
    );

    let calculatedTotal = 0;
    items.forEach((id: string) => {
      const product = productMap.get(id);
      if (!product) {
        next(new BadRequestError(`Товар с ID ${id} не найден`));
        return;
      }
      if (product.price === null || product.price === undefined) {
        next(new BadRequestError(`Товар '${product.title}' - бесценный`));
        return;
      }
      calculatedTotal += product.price;
    });

    if (calculatedTotal !== total) {
      return next(new BadRequestError('Общая сумма заказа не совпадает с суммой товаров'));
    }

    const orderId = faker.string.uuid();

    return res.status(200).send({
      id: orderId,
      total: calculatedTotal,
    });
  } catch (error) {
    return next(error);
  }
};

export default createOrder;
