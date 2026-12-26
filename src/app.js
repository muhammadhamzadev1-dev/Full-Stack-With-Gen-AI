import express from "express";
const app = express();

// MiddleWares
app.use(express.json());
// import Statements
import authRouter from "./routes/auth.routes.js";

// Routes
app.use("/api/auth", authRouter);

export default app;
