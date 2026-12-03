import {type Request, type Response} from 'express'
import { authService } from './auth.service';

const signup =  async (req: Request, res: Response) => {
    try {
        const result = await authService.signupInDB(req.body);

        res.status(201).json( {
            success: true,
            message: "User registered successfully",
            data: result.rows[0]
        });
    } catch (error: any) {
        res.status(error.statusCode).json({
            success: false,
            message: error.message,
            error: error,
        })
    }
}

const login =  async (req: Request, res: Response) => {
    try {
        // console.log(req.body);
        const result = await authService.loginIntoDB(req.body)
        console.log(result);
        res.status(200).json({
            success: true,
            message: "Login successful",
            data: result,
        })
    } catch (error: any) {
        res.status(error.statusCode).json({
            success: false,
            message: error.message,
            error: error,
        })
    }
}
export const authController = {
    signup, login
};