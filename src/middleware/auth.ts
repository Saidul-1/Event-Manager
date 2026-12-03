import type {Request, Response, NextFunction } from "express";
import config from '../config/env';
import jwt, { type JwtPayload } from "jsonwebtoken";
import { pool } from "../config/db";

type Role = "attendee" | "organizer";
const auth = (...roles: Role[]) => {
    // console.log(roles);
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            const token = req.headers.authorization;
            if(!token) {
                throw Object.assign(new Error("Missing or Invalid Token"), {statusCode: 401});
            }

            const payload = jwt.verify(token, config.jwt_secret as string) as JwtPayload;
            // console.log(payload);

            const user = await pool.query(`SELECT * FROM users where email=$1`,[payload.email]);
            if(user.rowCount === 0) {
                throw Object.assign(new Error("Missing or Invalid Token"), {statusCode: 401});
            }
            if(!roles.includes(user.rows[0].role)) {
                throw Object.assign(new Error("Access Forbidden"), {statusCode: 403});
            }

            req.currentUser = payload;
            next();

        } catch (error) {
            next(error);
        }
    }
}
export default auth;