import { useEffect, useRef, useState } from "react";
import BotonModoAccesibilidad from "./BotonModoAccesibilidad";
import ConsultaForm from "./ConsultaForm";
import ConfirmacionVoz from "./ConfirmacionVoz";
import TramiteResult from "./TramiteResult";
import AbstentionMessage from "./AbstentionMessage";
import LogoPenalolen from "./LogoPenalolen";
import MuniFooter from "./MuniFooter";
import { consultarTramite } from "../services/tramitesApi";
import {
  detenerLectura,
  lecturaDisponible,
  leer,
  textoAbstencion,
  textoConfirmacion,
  textoFicha,
  MENSAJE_ERROR_VOZ,
} from "../services/voz";
import { useSpeechRecognition } from "../hooks/useSpeechRecognition";
import type { ConsultaResponse } from "../types/tramite";

type Estado = "idle" | "loading" | "success" | "no-match" | "error";
type TamanoTexto = "normal" | "grande" | "pequeno";

// Preferencia del modo accesibilidad (micrófono + lectura en voz alta).
const CLAVE_MODO_ACCESIBILIDAD = "munichat:modo-accesibilidad";

const SUGERENCIAS_RAPIDAS = [
  "Primera licencia clase B",
  "Renovar licencia de conducir",
  "Permiso de circulación",
  "Licencia clase C",
  "Licencia clase D",
];

function leerModoAccesibilidad(): boolean {
  try {
    return localStorage.getItem(CLAVE_MODO_ACCESIBILIDAD) === "1";
  } catch {
    return false;
  }
}

interface Props {
  onNavegar: (ruta: string) => void;
}

/**
 * Asistente para el vecino: consulta por texto o voz y nunca pide sesión.
 * El acceso de funcionarios está en `/panel` (US-05).
 */
function ChatApp({ onNavegar }: Props) {
  const [estado, setEstado] = useState<Estado>("idle");
  const [respuesta, setRespuesta] = useState<ConsultaResponse | null>(null);
  const [confirmandoVoz, setConfirmandoVoz] = useState(false);
  const [modoAccesibilidad, setModoAccesibilidad] =
    useState<boolean>(leerModoAccesibilidad);
  const [tamanoTexto, setTamanoTexto] = useState<TamanoTexto>("normal");
  const [altoContraste, setAltoContraste] = useState(false);

  const voz = useSpeechRecognition();
  const confirmacionLeidaRef = useRef("");

  // Al terminar de hablar: pedir confirmación y leer lo escuchado en voz alta.
  useEffect(() => {
    if (!modoAccesibilidad) return;
    if (
      voz.estado === "listo" &&
      voz.transcripcion &&
      confirmacionLeidaRef.current !== voz.transcripcion
    ) {
      confirmacionLeidaRef.current = voz.transcripcion;
      setConfirmandoVoz(true);
      leer(textoConfirmacion(voz.transcripcion));
    }
  }, [modoAccesibilidad, voz.estado, voz.transcripcion]);

  // Leer la respuesta completa en voz alta (ficha, abstención o error).
  // Solo en modo accesibilidad; sin él la página opera normal, sin lectura.
  useEffect(() => {
    if (!modoAccesibilidad || !lecturaDisponible()) return;
    if (estado === "success" && respuesta?.encontrado) {
      leer(textoFicha(respuesta.ficha));
    } else if (estado === "no-match" && respuesta && !respuesta.encontrado) {
      leer(textoAbstencion(respuesta.mensaje, respuesta.opciones));
    } else if (estado === "error") {
      leer(MENSAJE_ERROR_VOZ);
    }
  }, [modoAccesibilidad, estado, respuesta]);

  useEffect(() => {
    return () => detenerLectura();
  }, []);

  const handleToggleModoAccesibilidad = () => {
    const activado = !modoAccesibilidad;
    setModoAccesibilidad(activado);
    try {
      localStorage.setItem(CLAVE_MODO_ACCESIBILIDAD, activado ? "1" : "0");
    } catch {
      // Navegador en modo privado: el modo no se recordará entre visitas.
    }
    // Al apagar, no queda nada hablando ni esperando confirmación.
    detenerLectura();
    setConfirmandoVoz(false);
    confirmacionLeidaRef.current = "";
    voz.reiniciar();
  };

  const handleConsulta = async (pregunta: string) => {
    setEstado("loading");
    setRespuesta(null);
    try {
      const data = await consultarTramite(pregunta);
      setRespuesta(data);
      setEstado(data.encontrado ? "success" : "no-match");
    } catch {
      setEstado("error");
    }
  };

  const handleMicrofono = () => {
    setConfirmandoVoz(false);
    confirmacionLeidaRef.current = "";
    if (voz.estado === "escuchando") {
      voz.detener();
    } else {
      detenerLectura();
      voz.iniciar();
    }
  };

  const handleBuscarPorVoz = () => {
    const pregunta = voz.transcripcion;
    setConfirmandoVoz(false);
    voz.reiniciar();
    if (pregunta.trim()) void handleConsulta(pregunta.trim());
  };

  const handleHablarOtraVoz = () => {
    setConfirmandoVoz(false);
    voz.reiniciar();
    detenerLectura();
    voz.iniciar();
  };

  const mensajeLeible =
    estado === "success" && respuesta?.encontrado
      ? textoFicha(respuesta.ficha)
      : estado === "no-match" && respuesta && !respuesta.encontrado
        ? textoAbstencion(respuesta.mensaje, respuesta.opciones)
        : "";

  const mostrarControlesLectura =
    modoAccesibilidad && lecturaDisponible() && mensajeLeible.length > 0;

  const clasesPagina = [
    "pagina-muni",
    altoContraste ? "alto-contraste" : "",
    tamanoTexto === "grande" ? "texto-grande" : "",
    tamanoTexto === "pequeno" ? "texto-pequeno" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={clasesPagina}>
      <header className="muni-header">
        <div className="muni-header__inner">
          <div className="muni-header__marca">
            <LogoPenalolen variant="color" />
            <span className="muni-header__etiqueta">Asistente de Trámites</span>
          </div>

          <nav className="muni-header__acciones" aria-label="Navegación principal">
            <a
              className="muni-header__enlace"
              href="https://tramites.penalolen.cl/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Portal de Trámites
            </a>
            <button
              type="button"
              className="enlace-panel"
              onClick={() => onNavegar("/panel")}
            >
              Panel de funcionarios
            </button>
            <BotonModoAccesibilidad
              activo={modoAccesibilidad}
              onToggle={handleToggleModoAccesibilidad}
            />
          </nav>
        </div>
      </header>

      <div className="barra-accesibilidad" aria-label="Ajustes visuales">
        <button
          type="button"
          className={`barra-accesibilidad__btn ${tamanoTexto === "grande" ? "barra-accesibilidad__btn--activo" : ""}`}
          onClick={() => setTamanoTexto("grande")}
          aria-label="Aumentar tamaño del texto"
          title="Aumentar tamaño del texto"
        >
          +a
        </button>
        <button
          type="button"
          className={`barra-accesibilidad__btn ${tamanoTexto === "normal" ? "barra-accesibilidad__btn--activo" : ""}`}
          onClick={() => setTamanoTexto("normal")}
          aria-label="Tamaño normal del texto"
          title="Tamaño normal del texto"
        >
          a
        </button>
        <button
          type="button"
          className={`barra-accesibilidad__btn ${tamanoTexto === "pequeno" ? "barra-accesibilidad__btn--activo" : ""}`}
          onClick={() => setTamanoTexto("pequeno")}
          aria-label="Reducir tamaño del texto"
          title="Reducir tamaño del texto"
        >
          -a
        </button>
        <button
          type="button"
          className={`barra-accesibilidad__btn barra-accesibilidad__btn--contraste ${altoContraste ? "barra-accesibilidad__btn--activo" : ""}`}
          onClick={() => setAltoContraste((v) => !v)}
          aria-pressed={altoContraste}
          aria-label="Alternar alto contraste"
          title="Alternar alto contraste"
        >
          a
        </button>
      </div>

      <main className="app">
        <section className="hero-muni">
          <h1 className="hero-muni__titulo">
            Asistente Virtual de <strong>trámites municipales</strong> de{" "}
            <span className="hero-muni__destacado">Peñalolén</span>
          </h1>
          <p className="hero-muni__horario">
            Horario de atención presencial: 08:30 a 14:00 hrs.
          </p>
          <p className="hero-muni__instruccion">
            Escribe el <strong>trámite</strong> que buscas
          </p>

          <ConsultaForm
            onSubmit={handleConsulta}
            disabled={estado === "loading"}
            conVoz={modoAccesibilidad}
            vozSoportada={voz.soportado}
            estadoVoz={voz.estado}
            transcripcionVoz={voz.transcripcion}
            errorVoz={voz.error}
            onMicrofono={handleMicrofono}
          />

          <div className="sugerencias-busqueda" aria-label="Sugerencias de búsqueda">
            <span className="sugerencias-busqueda__titulo">
              <strong>Sugerencias</strong> de búsquedas:
            </span>
            <div className="sugerencias-busqueda__lista">
              {SUGERENCIAS_RAPIDAS.map((texto) => (
                <button
                  key={texto}
                  type="button"
                  className="sugerencias-busqueda__chip"
                  disabled={estado === "loading"}
                  onClick={() => void handleConsulta(texto)}
                >
                  {texto}
                </button>
              ))}
            </div>
          </div>
        </section>

        {modoAccesibilidad && confirmandoVoz && (
          <ConfirmacionVoz
            transcripcion={voz.transcripcion}
            onBuscar={handleBuscarPorVoz}
            onHablarOtraVez={handleHablarOtraVoz}
            onEscucharDeNuevo={() => leer(textoConfirmacion(voz.transcripcion))}
            disabled={estado === "loading"}
          />
        )}

        {estado === "loading" && (
          <p className="estado-cargando" role="status">
            Buscando información...
          </p>
        )}

        {estado === "success" && respuesta?.encontrado && (
          <section className="resultado-bloque">
            <TramiteResult ficha={respuesta.ficha} />
            {mostrarControlesLectura && (
              <div className="lectura-controles">
                <button type="button" onClick={() => leer(mensajeLeible)}>
                  <span aria-hidden="true">🔊</span> Escuchar de nuevo
                </button>
                <button type="button" onClick={detenerLectura}>
                  <span aria-hidden="true">🔇</span> Detener
                </button>
              </div>
            )}
          </section>
        )}

        {estado === "no-match" && respuesta && !respuesta.encontrado && (
          <section className="resultado-bloque">
            <AbstentionMessage
              mensaje={respuesta.mensaje}
              canal={respuesta.canal_derivacion}
              opciones={respuesta.opciones}
              onElegirOpcion={async (id) => {
                setEstado("loading");
                try {
                  const data = await consultarTramite("", id);
                  setRespuesta(data);
                  setEstado(data.encontrado ? "success" : "no-match");
                } catch {
                  setEstado("error");
                }
              }}
            />
            {mostrarControlesLectura && (
              <div className="lectura-controles">
                <button type="button" onClick={() => leer(mensajeLeible)}>
                  <span aria-hidden="true">🔊</span> Escuchar de nuevo
                </button>
                <button type="button" onClick={detenerLectura}>
                  <span aria-hidden="true">🔇</span> Detener
                </button>
              </div>
            )}
          </section>
        )}

        {estado === "error" && (
          <p className="error" role="alert">
            No se pudo conectar con el servidor. Verifica que el backend esté en
            ejecución e inténtalo nuevamente.
          </p>
        )}

        {estado === "idle" && (
          <section
            className="destacados-muni"
            aria-label="Trámites frecuentes y accesos"
          >
            <h2 className="destacados-muni__titulo">
              Buscar por <strong>Trámites</strong> frecuentes
            </h2>

            <div className="destacados-muni__grid">
              <article className="tarjeta-muni">
                <div className="tarjeta-muni__icono" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                    <path d="M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm0 2v10h14V7H5Zm2 2h4v4H7V9Zm6 1h4v1.5h-4V10Zm0 3h4v1.5h-4V13Z" />
                  </svg>
                </div>
                <h3>
                  <strong>Licencias</strong> de Conducir
                </h3>
                <ul className="tarjeta-muni__lista">
                  <li>
                    <button
                      type="button"
                      onClick={() => void handleConsulta("Primera licencia clase B")}
                    >
                      › Primera licencia clase B
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => void handleConsulta("Renovar licencia de conducir")}
                    >
                      › Control o renovación de licencias
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => void handleConsulta("Licencia clase C")}
                    >
                      › Solicitud de licencia clase C
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => void handleConsulta("Licencia clase D")}
                    >
                      › Solicitud de licencia clase D
                    </button>
                  </li>
                </ul>
              </article>

              <article className="tarjeta-muni">
                <div className="tarjeta-muni__icono" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                    <path d="M5 11l1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11v6a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1v-1H8v1a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-6Zm2.7-4-1 3h10.6l-1-3H7.7ZM7.5 14a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Zm9 0a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z" />
                  </svg>
                </div>
                <h3>
                  <strong>Permiso</strong> de Circulación
                </h3>
                <ul className="tarjeta-muni__lista">
                  <li>
                    <button
                      type="button"
                      onClick={() => void handleConsulta("Obtención de permiso de circulación")}
                    >
                      › Obtención de permiso de circulación
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => void handleConsulta("Renovación de permiso de circulación")}
                    >
                      › Renovación de permiso de circulación
                    </button>
                  </li>
                </ul>
              </article>

              <article className="tarjeta-muni">
                <div className="tarjeta-muni__icono" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                    <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm5.9 9h-2.9a15.3 15.3 0 0 0-1.2-5 8 8 0 0 1 4.1 5ZM12 4.1A13.4 13.4 0 0 1 13.5 11h-3A13.4 13.4 0 0 1 12 4.1ZM4.1 13h2.9a15.3 15.3 0 0 0 1.2 5 8 8 0 0 1-4.1-5Zm2.9-2H4.1a8 8 0 0 1 4.1-5 15.3 15.3 0 0 0-1.2 5Zm5 8.9A13.4 13.4 0 0 1 10.5 13h3a13.4 13.4 0 0 1-1.5 6.9Zm1.8-1.9a15.3 15.3 0 0 0 1.2-5h2.9a8 8 0 0 1-4.1 5Z" />
                  </svg>
                </div>
                <h3>
                  <strong>Accesos</strong> Oficiales
                </h3>
                <ul className="tarjeta-muni__lista">
                  <li>
                    <a
                      href="https://tramites.penalolen.cl/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      › Portal tramites.penalolen.cl
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://www.penalolen.cl/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      › Sitio web Municipalidad
                    </a>
                  </li>
                  <li>
                    <a href="mailto:oirsdigital@penalolen.cl">
                      › OIRS Digital (oirsdigital@penalolen.cl)
                    </a>
                  </li>
                </ul>
              </article>
            </div>
          </section>
        )}
      </main>

      <MuniFooter onIrPanel={() => onNavegar("/panel")} />
    </div>
  );
}

export default ChatApp;
