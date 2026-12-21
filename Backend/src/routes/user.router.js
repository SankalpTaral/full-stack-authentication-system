
import express from 'express'
import { verifyAccessToken } from '../middlewares/user.middleware.js';
import { getProfile } from '../controllers/user.controller.js';

const userRouter = express.Router();

userRouter.get("/profile",verifyAccessToken,getProfile);

export default userRouter;