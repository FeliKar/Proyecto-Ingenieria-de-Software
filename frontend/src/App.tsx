import { useEffect, useState } from "react";
import "./App.css";
import ChatApp from "./components/ChatApp";
import PanelPage from "./components/PanelPage";

const CLAVE_ALTO_CONTRASTE = "munichat:alto-contraste";

function leerAltoContraste(): boolean {
  try {
    return localStorage.getItem(CLAVE_ALTO_CONTRASTE) === "1";
  } catch {
    return false;
  }
}

/**
 * Rutas de MuniChat (sin dependencias de router):
 *
 *   /        asistente para el vecino (sin sesión)
 *   /panel   panel de funcionarios (sesión, US-05)
 *
 * La navegación usa History API para no recargar la página; `popstate`
 * mantiene el estado al usar el botón "atrás" del navegador.
 */
function rutaActual(): string {
  return window.location.pathname.startsWith("/panel") ? "/panel" : "/";
}

function App() {
  const [ruta, setRuta] = useState<string>(rutaActual);
  const [altoContraste, setAltoContraste] = useState(leerAltoContraste);

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE_ALTO_CONTRASTE, altoContraste ? "1" : "0");
    } catch {
      // La preferencia sigue activa durante esta visita si no hay almacenamiento.
    }
  }, [altoContraste]);

  useEffect(() => {
    const alVolver = () => setRuta(rutaActual());
    window.addEventListener("popstate", alVolver);
    return () => window.removeEventListener("popstate", alVolver);
  }, []);

  const navegar = (destino: string) => {
    window.history.pushState({}, "", destino);
    setRuta(destino);
  };

  return (
    <div className={altoContraste ? "alto-contraste" : ""}>
      {ruta === "/panel" ? (
        <PanelPage
          onNavegar={navegar}
          altoContraste={altoContraste}
          onToggleAltoContraste={() => setAltoContraste((activo) => !activo)}
        />
      ) : (
        <ChatApp
          onNavegar={navegar}
          altoContraste={altoContraste}
          onToggleAltoContraste={() => setAltoContraste((activo) => !activo)}
        />
      )}
    </div>
  );
}

export default App;
