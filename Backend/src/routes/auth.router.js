
import express from 'express'
import { login, refresh } from '../controllers/auth.controller.js';

const authRouter = express.Router();

authRouter.post("/login",login);

authRouter.post("/refresh",refresh)

export default authRouter;