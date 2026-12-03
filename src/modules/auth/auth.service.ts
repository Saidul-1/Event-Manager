import { pool } from '../../config/db';
import type { IUser } from '../auth/auth.interface';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import config from '../../config/env'
import type { ILogin } from './auth.interface';

const signupInDB = async (payload: IUser) => {
    const {name, email, password, role} = payload;
    if(!name || !email || !password) {
        throw Object.assign(new Error("Bad Request"), {'statusCode': 400});
    }

    const hashPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(`
        INSERT INTO users (name, email, password, role) 
        VALUES ($1, $2, $3, COALESCE($4, 'attendee'))
        ON CONFLICT (email) DO NOTHING
        RETURNING *
    `, [name, email, hashPassword, role]);

    if(result.rowCount === 0) {
        throw Object.assign(new Error("Email already registered"), {'statusCode': 409});
    }
    delete result.rows[0].password;

    return result;
}

const loginIntoDB = async (payload: ILogin) => {
    const {email, password} = payload;
    if(!email || !password) {
        throw Object.assign(new Error("Bad Request"), {'statusCode': 400});
    }
    const user = await pool.query(`
        SELECT * FROM users WHERE email=$1
    `, [email]);

    if(user.rowCount == 0) {
        throw Object.assign(new Error("invalid email or password"), {'statusCode': 401});
    }
    
    const matchPassword = await bcrypt.compare(password, user.rows[0].password);

    if(!matchPassword) {
        throw Object.assign(new Error("invalid email or password"), {'statusCode': 401});  
    }

    const jwtPayload = {
        id: user.rows[0].id,
        name: user.rows[0].name,
        email: user.rows[0].email,
        role: user.rows[0].role
    };

    const jwtToken = jwt.sign(jwtPayload, config.jwt_secret as string, {expiresIn: '7d'});
    // console.log(jwtToken);

    return {"token": jwtToken, "user": jwtPayload};
}


export const authService = {
    signupInDB, loginIntoDB
}