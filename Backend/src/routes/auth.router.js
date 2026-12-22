
import express from 'express'
import { login, refresh, register } from '../controllers/auth.controller.js';

const authRouter = express.Router();

authRouter.post("/login",login);

authRouter.post("/refresh",refresh)

authRouter.post("/register",register);

export default authRouter;