import express from "express";
import isAuth from "../middlewares/isAuth.js";
import { getCredits, addCredits } from "../controllers/credits.controller.js";


const creditRouter = express.Router();

creditRouter.get("/", isAuth, getCredits);
creditRouter.post("/add", isAuth, addCredits);

export default creditRouter;