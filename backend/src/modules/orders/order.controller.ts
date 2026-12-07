import { Request, Response } from 'express';
import { z } from 'zod';
import { Types } from 'mongoose';
import { HttpError } from '../../utils/http-error';
import { OrderModel } from './order.model';

const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        productName: z.string().min(1),
        variety: z.string().optional().default(''),
        quantity: z.number().int().positive(),
        unitPrice: z.number().nonnegative(),
        weight: z.string().min(1),
      })
    )
    .min(1, 'El pedido debe tener al menos un producto'),
  subtotal: z.number().nonnegative(),
  shippingCost: z.number().nonnegative(),
  total: z.number().nonnegative(),
  customerName: z.string().optional().default(''),
  customerEmail: z.string().optional().default(''),
  shippingAddress: z.string().optional().default(''),
});

function generateOrderNumber(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `KF-${ts}-${rand}`;
}

export async function createOrder(req: Request, res: Response) {
  const data = createOrderSchema.parse(req.body);

  const order = await OrderModel.create({
    userId: new Types.ObjectId(req.user!.userId),
    orderNumber: generateOrderNumber(),
    customerName: data.customerName,
    customerEmail: data.customerEmail,
    shippingAddress: data.shippingAddress,
    paymentStatus: 'Pendiente',
    items: data.items.map((item) => ({
      ...item,
      productId: new Types.ObjectId(item.productId),
    })),
    subtotal: data.subtotal,
    shippingCost: data.shippingCost,
    total: data.total,
  });

  res.status(201).json(order);
}

export async function listOrders(req: Request, res: Response) {
  const orders = await OrderModel.find().sort({ createdAt: -1 }).lean();
  res.json(orders.map((o) => ({ ...o, id: String(o._id) })));
}

export async function getUserOrders(req: Request, res: Response) {
  const orders = await OrderModel.find({ userId: req.user!.userId })
    .sort({ createdAt: -1 })
    .lean();
  res.json(orders.map((o) => ({ ...o, id: String(o._id) })));
}

export async function updateOrderStatus(req: Request, res: Response) {
  const { id } = req.params;
  const { status } = z
    .object({ status: z.enum(['Pendiente', 'Tostando', 'Enviado', 'Entregado', 'Cancelado']) })
    .parse(req.body);

  const order = await OrderModel.findByIdAndUpdate(id, { status }, { new: true });
  if (!order) throw new HttpError(404, 'Pedido no encontrado');
  res.json(order);
}
