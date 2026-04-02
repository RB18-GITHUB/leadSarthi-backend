import cors from "cors";
import express from "express";
import { errorHandler, notFoundHandler } from "./middleware/error-handler.js";
import voiceRoutes from "./routes/voice.routes.js";

const app = express();

app.use(
  cors({
    origin: true,
    credentials: true
  })
);
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "Voice assistant backend is running"
  });
});

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Backend API is running. Use the Next.js frontend in my-app."
  });
});

app.use("/api/voice", voiceRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
