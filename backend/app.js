import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import projectRoutes from './routes/projectRoutes.js'
import {errorMiddleware} from "./middleware/errorMiddleware.js";

dotenv.config();

const app = express();


app.use(helmet());

app.use(cors({
  origin: process.env.CLIENT_URL
    || "http://localhost:5173"
}));

app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "ProjectReplay backend is running"
  });
});

app.use("/api/projects", projectRoutes);
app.use("/api", projectRoutes);
app.use(errorMiddleware);

export default app;