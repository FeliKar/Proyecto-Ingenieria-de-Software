import { telefonoHref } from "../components/AbstentionMessage";
import type { CanalDerivacion } from "../types/tramite";

interface Props {
  mensaje: string;
  canal: CanalDerivacion;
  opciones?: { id: string; tramite: string }[];
  onElegirOpcion: (id: string) => void;
}

/** Abstención compacta: opciones para elegir o derivación al canal oficial. */
export default function WidgetAbstencion({
  mensaje,
  canal,
  opciones,
  onElegirOpcion,
}: Props) {
  const hayOpciones = Boolean(opciones && opciones.length > 0);

  return (
    <section className="mc-abstencion" aria-live="polite">
      <p className="mc-mensaje">{mensaje}</p>

      {hayOpciones && (
        <div className="mc-opciones" role="group" aria-label="Opciones de trámite">
          <p className="mc-etiqueta">Elige una opción</p>
          {opciones!.map((opcion) => (
            <button
              key={opcion.id}
              type="button"
              onClick={() => onElegirOpcion(opcion.id)}
            >
              {opcion.tramite}
              <span aria-hidden="true"> →</span>
            </button>
          ))}
        </div>
      )}

      <div className="mc-canales">
        <p className="mc-etiqueta">
          {hayOpciones ? "También puedes revisar" : "Canal oficial"}
        </p>
        <p className="mc-canal-nombre">{canal.nombre}</p>
        <div className="mc-acciones">
          <a
            className="mc-enlace"
            href={canal.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Ir al canal oficial
            <span aria-hidden="true"> ↗</span>
          </a>
          {canal.telefono && (
            <a className="mc-boton-secundario" href={telefonoHref(canal.telefono)}>
              <span aria-hidden="true">📞</span> Llamar
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
