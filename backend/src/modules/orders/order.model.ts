import { Schema, model, Types } from 'mongoose';

export type OrderStatus = 'Pendiente' | 'Tostando' | 'Enviado' | 'Entregado' | 'Cancelado';

export interface OrderItemDoc {
  productId: Types.ObjectId;
  productName: string;
  variety: string;
  quantity: number;
  unitPrice: number;
  weight: string;
}

export interface OrderDocument {
  userId: Types.ObjectId;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  paymentStatus: 'Pagado' | 'Pendiente';
  items: OrderItemDoc[];
  subtotal: number;
  shippingCost: number;
  total: number;
  status: OrderStatus;
}

const orderItemSchema = new Schema<OrderItemDoc>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    productName: { type: String, required: true },
    variety: { type: String, default: '' },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    weight: { type: String, required: true },
  },
  { _id: false }
);

const orderSchema = new Schema<OrderDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    orderNumber: { type: String, required: true, unique: true },
    customerName: { type: String, default: '' },
    customerEmail: { type: String, default: '' },
    shippingAddress: { type: String, default: '' },
    paymentStatus: { type: String, enum: ['Pagado', 'Pendiente'], default: 'Pendiente' },
    items: { type: [orderItemSchema], required: true },
    subtotal: { type: Number, required: true, min: 0 },
    shippingCost: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['Pendiente', 'Tostando', 'Enviado', 'Entregado', 'Cancelado'],
      default: 'Pendiente',
    },
  },
  { timestamps: true, versionKey: false }
);

orderSchema.set('toJSON', {
  transform: (_doc, ret: any) => {
    ret.id = String(ret._id);
    delete ret._id;
    return ret;
  },
});

export const OrderModel = model<OrderDocument>('Order', orderSchema);
