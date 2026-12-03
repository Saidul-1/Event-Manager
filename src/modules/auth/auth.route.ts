import Router from 'express'
import { authController } from './auth.controller';

export const authRouter = Router();

// api/v1/auth
authRouter.post('/signup', authController.signup);
authRouter.post('/login', authController.login);
