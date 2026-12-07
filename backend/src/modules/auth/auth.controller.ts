import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { HttpError } from '../../utils/http-error';
import { UserModel } from './user.model';
import { loginSchema, registerSchema } from './auth.validation';

function signToken(userId: string, role: 'admin' | 'user'): string {
  return jwt.sign({ userId, role }, env.JWT_SECRET, { expiresIn: '7d' });
}

export async function register(req: Request, res: Response) {
  const { email, password } = registerSchema.parse(req.body);

  const exists = await UserModel.findOne({ email });
  if (exists) throw new HttpError(409, 'Ya existe una cuenta con ese correo');

  const user = await UserModel.create({ email, password, role: 'user' });
  const token = signToken(String(user._id), user.role);

  res.status(201).json({ token, user });
}

export async function login(req: Request, res: Response) {
  const { email, password } = loginSchema.parse(req.body);

  const user = await UserModel.findOne({ email });
  if (!user || !(await user.comparePassword(password))) {
    throw new HttpError(401, 'Correo o contraseña incorrectos');
  }

  const token = signToken(String(user._id), user.role);
  res.json({ token, user });
}

export async function me(req: Request, res: Response) {
  const user = await UserModel.findById(req.user!.userId);
  if (!user) throw new HttpError(404, 'Usuario no encontrado');
  res.json({ user });
}
