import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes";
import panelRoutes from "./routes/panel.routes";
import tramitesRoutes from "./routes/tramites.routes";
import { integracion } from "./config";

const app = express();

// El widget puede vivir en otro origen (el portal). En desarrollo se aceptan
// los puertos de Vite; en producción se define CORS_ORIGINS. Las peticiones
// sin Origin (mismo origen, curl, tests) siempre pasan.
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || integracion.corsOrigenes.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
  })
);
app.use(express.json());

app.use("/api/tramites", tramitesRoutes);
// Sesión del funcionario y panel (US-05). El vecino no pasa por aquí.
app.use("/api/auth", authRoutes);
app.use("/api/panel", panelRoutes);

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

export default app;
