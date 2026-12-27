import Router from "express";
const authRouter = Router();
import * as authController from "../controllers/auth.controller.js";

/**
 * @Route /api/auth/register
 * @Method POST
 * @Description Register a new user
 * @Access Public
 */

authRouter.post("/register", authController.registerUserController);

/**
 * @Route /api/auth/login
 * @Method POST
 * @Description Login a user
 * @Access Public
 */
authRouter.post("/login", authController.loginUserController);

/**
 * @Route /api/auth/logout
 * @Method POST
 * @Description logout a user
 * @Access Public
 */
authRouter.get("/logout", authController.logoutUserController);

export default authRouter;
