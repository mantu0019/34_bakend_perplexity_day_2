import express from 'express'
const authRouter =express.Router()
import { registerController,loginController,getMeController, verifyEmail } from "../controller/auth.controller.js"
import { registerValidators,loginValidators, } from '../validators/validatores.js'
import { identifyUser } from '../middleware/identifyUser.js'



authRouter.post("/register",registerValidators,registerController,)
authRouter.post("/login",loginValidators,loginController)
authRouter.get("/get-me",identifyUser,getMeController)
authRouter.get("/verify-email",verifyEmail)

 
export default authRouter