import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { consultarTramite } from "../services/tramitesApi";
import { useSpeechRecognition } from "../hooks/useSpeechRecognition";
import {
  detenerLectura,
  lecturaDisponible,
  leer,
  textoAbstencion,
  textoFicha,
} from "../services/voz";
import type {
  ConsultaResponse,
  ContextoPagina,
} from "../types/tramite";
import { esPaginaDeTramite, leerContexto, tituloCorto } from "./contexto";
import WidgetAbstencion from "./WidgetAbstencion";
import WidgetFicha from "./WidgetFicha";

type Estado = "idle" | "loading" | "success" | "no-match" | "error";

interface Props {
  apiBase?: string;
}

const SUGERENCIAS = [
  "Primera licencia clase B",
  "Permiso de circulación",
  "Solicitud de atención veterinaria",
];

const MENSAJE_ERROR_CONEXION =
  "No pude conectar con el servidor. Revisa que esté en ejecución e inténtalo de nuevo.";

function mensajeError(error: unknown): string {
  const texto = error instanceof Error ? error.message : "";
  if (texto.includes("429")) {
    return "Recibí demasiadas consultas seguidas. Espera un momento y vuelve a intentar.";
  }
  return MENSAJE_ERROR_CONEXION;
}

export default function Widget({ apiBase = "" }: Props) {
  const [abierto, setAbierto] = useState(false);
  const [pregunta, setPregunta] = useState("");
  const [estado, setEstado] = useState<Estado>("idle");
  const [respuesta, setRespuesta] = useState<ConsultaResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [contexto, setContexto] = useState<ContextoPagina>(() => leerContexto());

  const fabRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const contextoInicialRef = useRef(false);

  const voz = useSpeechRecognition();
  const escuchando = voz.estado === "escuchando";
  const puedeLeer = lecturaDisponible();

  const consultar = useCallback(
    async (
      texto: string,
      tramiteId?: string,
      contextoPagina?: ContextoPagina
    ) => {
      abortRef.current?.abort();
      const control = new AbortController();
      abortRef.current = control;

      const contextoActual = contextoPagina ?? leerContexto();
      setContexto(contextoActual);
      setEstado("loading");
      setRespuesta(null);
      setError(null);

      try {
        const data = await consultarTramite(texto, tramiteId, {
          apiBase,
          contexto: contextoActual,
          signal: control.signal,
        });
        if (control.signal.aborted) return;
        setRespuesta(data);
        setEstado(data.encontrado ? "success" : "no-match");
      } catch (fallo) {
        if (control.signal.aborted) return;
        setError(mensajeError(fallo));
        setEstado("error");
      }
    },
    [apiBase]
  );

  const abrirPanel = () => {
    const contextoActual = leerContexto();
    setContexto(contextoActual);
    setAbierto(true);

    // En una ficha del portal, el widget parte respondiendo sobre esa página.
    if (!contextoInicialRef.current && esPaginaDeTramite(contextoActual.url)) {
      contextoInicialRef.current = true;
      void consultar("", undefined, contextoActual);
    }
  };

  const cerrarPanel = useCallback(() => {
    setAbierto(false);
    detenerLectura();
    window.requestAnimationFrame(() => fabRef.current?.focus());
  }, []);

  useEffect(() => {
    if (!abierto) return;
    const enfocar = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => window.clearTimeout(enfocar);
  }, [abierto]);

  useEffect(() => {
    if (!abierto) return;
    const alPresionar = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") {
        evento.preventDefault();
        cerrarPanel();
      }
    };
    window.addEventListener("keydown", alPresionar);
    return () => window.removeEventListener("keydown", alPresionar);
  }, [abierto, cerrarPanel]);

  useEffect(() => {
    if (voz.estado === "listo" && voz.transcripcion) {
      setPregunta(voz.transcripcion);
      inputRef.current?.focus();
    }
  }, [voz.estado, voz.transcripcion]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      detenerLectura();
    };
  }, []);

  const enviar = (evento: FormEvent) => {
    evento.preventDefault();
    const texto = pregunta.trim();
    if (!texto || estado === "loading") return;
    voz.reiniciar();
    void consultar(texto);
  };

  const elegirOpcion = (id: string) => {
    setPregunta("");
    void consultar("", id);
  };

  const reintentar = () => {
    void consultar(pregunta.trim());
  };

  const leerRespuesta = () => {
    if (!respuesta) return;
    if (respuesta.encontrado) {
      leer(textoFicha(respuesta.ficha));
    } else {
      leer(textoAbstencion(respuesta.mensaje, respuesta.opciones));
    }
  };

  const enPaginaDeTramite = esPaginaDeTramite(contexto.url);
  const anuncio =
    estado === "loading"
      ? "Buscando información."
      : estado === "success" && respuesta?.encontrado
        ? `Información encontrada: ${respuesta.ficha.tramite}.`
        : estado === "no-match" && respuesta && !respuesta.encontrado
          ? respuesta.mensaje
          : estado === "error"
            ? error ?? MENSAJE_ERROR_CONEXION
            : "";

  return (
    <div className="mc-root">
      <section
        id="munichat-panel"
        className="mc-panel"
        role="dialog"
        aria-label="Asistente MuniChat"
        aria-describedby="mc-descripcion"
        aria-busy={estado === "loading"}
        hidden={!abierto}
      >
        <header className="mc-cabecera">
          <span className="mc-logo" aria-hidden="true">
            <svg viewBox="0 0 24 24" focusable="false">
              <path
                d="M4 4h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-5 4v-4H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z"
                fill="currentColor"
              />
              <circle cx="8" cy="10" r="1.35" fill="#FF8500" />
              <circle cx="12" cy="10" r="1.35" fill="#FF8500" />
              <circle cx="16" cy="10" r="1.35" fill="#FF8500" />
            </svg>
          </span>
          <div className="mc-titulos">
            <p className="mc-titulo">MuniChat</p>
            <p className="mc-subtitulo" id="mc-descripcion">
              Asistente de trámites municipales
            </p>
          </div>
          <button
            type="button"
            className="mc-cerrar"
            onClick={cerrarPanel}
            aria-label="Cerrar asistente"
          >
            <span aria-hidden="true">×</span>
          </button>
        </header>

        <div className="mc-cuerpo">
          <p className="mc-sr" role="status" aria-live="polite" aria-atomic="true">
            {anuncio}
          </p>

          {enPaginaDeTramite && (
            <p className="mc-contexto">
              <span aria-hidden="true">📍</span>{" "}
              <span>
                Página actual: <strong>{tituloCorto(contexto.titulo ?? "")}</strong>
              </span>
            </p>
          )}

          {estado === "idle" && (
            <div className="mc-bienvenida">
              <p>
                Hola, soy MuniChat. Te ayudo a encontrar requisitos, pasos y
                vigencia de los trámites municipales.
              </p>
              <p className="mc-etiqueta">Prueba con</p>
              <div className="mc-sugerencias">
                {SUGERENCIAS.map((sugerencia) => (
                  <button
                    key={sugerencia}
                    type="button"
                    onClick={() => {
                      setPregunta(sugerencia);
                      void consultar(sugerencia);
                    }}
                  >
                    {sugerencia}
                  </button>
                ))}
              </div>
            </div>
          )}

          {estado === "loading" && (
            <p className="mc-cargando" aria-hidden="true">
              <span className="mc-puntos">Buscando información</span>
            </p>
          )}

          {estado === "success" && respuesta?.encontrado && (
            <WidgetFicha
              ficha={respuesta.ficha}
              puedeEscuchar={puedeLeer}
              onEscuchar={leerRespuesta}
            />
          )}

          {estado === "no-match" && respuesta && !respuesta.encontrado && (
            <WidgetAbstencion
              mensaje={respuesta.mensaje}
              canal={respuesta.canal_derivacion}
              opciones={respuesta.opciones}
              onElegirOpcion={elegirOpcion}
            />
          )}

          {estado === "error" && (
            <div className="mc-error">
              <p>{error}</p>
              <button type="button" onClick={reintentar}>
                Reintentar
              </button>
            </div>
          )}
        </div>

        <form className="mc-form" onSubmit={enviar}>
          <div className="mc-fila">
            {voz.soportado && (
              <button
                type="button"
                className={
                  escuchando ? "mc-microfono mc-microfono--activo" : "mc-microfono"
                }
                onClick={escuchando ? voz.detener : voz.iniciar}
                aria-label={escuchando ? "Detener el micrófono" : "Hablar por micrófono"}
                aria-pressed={escuchando}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path
                    d="M12 15a3.5 3.5 0 0 0 3.5-3.5v-5a3.5 3.5 0 1 0-7 0v5A3.5 3.5 0 0 0 12 15Z"
                    fill="currentColor"
                  />
                  <path
                    d="M6 11.5a6 6 0 0 0 12 0M12 17.5V21M9 21h6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            )}
            <input
              ref={inputRef}
              type="text"
              value={pregunta}
              onChange={(evento) => setPregunta(evento.target.value)}
              placeholder="Escribe tu consulta…"
              aria-label="Escribe tu consulta sobre un trámite"
              autoComplete="off"
              disabled={estado === "loading"}
            />
            <button
              type="submit"
              className="mc-enviar"
              disabled={!pregunta.trim() || estado === "loading"}
              aria-label="Consultar"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M3 11.5 21 3l-7.5 18-2.6-7.4L3 11.5Z" fill="currentColor" />
              </svg>
            </button>
          </div>
          {escuchando && <p className="mc-ayuda">Te escucho… habla cerca del micrófono.</p>}
          {voz.estado === "listo" && voz.transcripcion && (
            <p className="mc-ayuda">
              Escuché: “{voz.transcripcion}”. Puedes editarlo antes de consultar.
            </p>
          )}
          {voz.error && <p className="mc-error-texto">{voz.error}</p>}
        </form>
      </section>

      <button
        ref={fabRef}
        type="button"
        className="mc-fab"
        onClick={abrirPanel}
        aria-label="Abrir asistente MuniChat"
        aria-expanded={abierto}
        aria-controls="munichat-panel"
        title="MuniChat"
        hidden={abierto}
      >
        <span className="mc-fab__icono" aria-hidden="true">
          <svg viewBox="0 0 24 24" focusable="false">
            <path
              d="M4 4h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-5 4v-4H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z"
              fill="currentColor"
            />
            <circle cx="8" cy="10" r="1.35" fill="#222957" />
            <circle cx="12" cy="10" r="1.35" fill="#222957" />
            <circle cx="16" cy="10" r="1.35" fill="#222957" />
          </svg>
        </span>
        <span className="mc-fab__punto" aria-hidden="true" />
      </button>
    </div>
  );
}
