import app from "./app";
import { servidor } from "./config";

app.listen(servidor.puerto, () => {
  console.log(`Backend escuchando en http://localhost:${servidor.puerto}`);
});
