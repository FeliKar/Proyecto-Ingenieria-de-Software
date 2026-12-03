import type { FichaTramite } from "../types/tramite";

interface Props {
  ficha: FichaTramite;
}

export default function TramiteResult({ ficha }: Props) {
  return (
    <div className="tramite-result">
      <h2>{ficha.tramite}</h2>

      {ficha.solo_enlace ? (
        // Catálogo oficial: no se inventan requisitos, pasos ni vigencia.
        // La información detallada vive en el sitio del municipio.
        <p className="solo-enlace-aviso">
          Este trámite se tramita directamente en el sitio oficial del
          municipio. Allí encuentras los requisitos, pasos y fechas actualizados.
        </p>
      ) : (
        <>
          <h3>Requisitos</h3>
          <ul>
            {ficha.requisitos.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>

          <h3>Pasos</h3>
          <ol>
            {ficha.pasos.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ol>

          <h3>Vigencia</h3>
          <p>{ficha.vigencia}</p>
        </>
      )}

      {ficha.enlace_oficial && (
        <a
          className="tramite-result__enlace"
          href={ficha.enlace_oficial}
          target="_blank"
          rel="noopener noreferrer"
        >
          Ver información oficial
        </a>
      )}
    </div>
  );
}
