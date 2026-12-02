import type { FichaTramite } from "../types/tramite";

interface Props {
  ficha: FichaTramite;
  puedeEscuchar: boolean;
  onEscuchar: () => void;
}

/** Ficha compacta para el panel del widget (sin depender de App.css). */
export default function WidgetFicha({
  ficha,
  puedeEscuchar,
  onEscuchar,
}: Props) {
  return (
    <article className="mc-ficha">
      <p className="mc-etiqueta">Trámite encontrado</p>
      <h3>{ficha.tramite}</h3>

      {ficha.solo_enlace ? (
        <p className="mc-aviso">
          Este trámite se gestiona directamente en el sitio oficial del
          municipio. Allí encontrarás los requisitos, pasos y fechas
          actualizados.
        </p>
      ) : (
        <>
          <section>
            <h4>Requisitos</h4>
            <ul>
              {ficha.requisitos.map((requisito, indice) => (
                <li key={indice}>{requisito}</li>
              ))}
            </ul>
          </section>

          <section>
            <h4>Pasos</h4>
            <ol>
              {ficha.pasos.map((paso, indice) => (
                <li key={indice}>{paso}</li>
              ))}
            </ol>
          </section>

          <section>
            <h4>Vigencia</h4>
            <p>{ficha.vigencia}</p>
          </section>
        </>
      )}

      <div className="mc-acciones">
        {ficha.enlace_oficial && (
          <a
            className="mc-enlace"
            href={ficha.enlace_oficial}
            target="_blank"
            rel="noopener noreferrer"
          >
            Ver información oficial
            <span aria-hidden="true"> ↗</span>
          </a>
        )}
        {puedeEscuchar && (
          <button type="button" className="mc-boton-secundario" onClick={onEscuchar}>
            <span aria-hidden="true">🔊</span> Escuchar
          </button>
        )}
      </div>
    </article>
  );
}
