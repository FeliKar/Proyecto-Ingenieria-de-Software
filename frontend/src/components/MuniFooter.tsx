import LogoPenalolen from "./LogoPenalolen";

interface Props {
  onIrPanel?: () => void;
}

/**
 * Pie de página institucional inspirado en https://tramites.penalolen.cl/.
 */
export default function MuniFooter({ onIrPanel }: Props) {
  return (
    <footer className="muni-footer">
      <div className="muni-footer__contenido">
        <div className="muni-footer__columna">
          <h3>INFORMACIÓN</h3>
          <ul>
            <li>
              <a
                href="https://tramites.penalolen.cl/"
                target="_blank"
                rel="noopener noreferrer"
              >
                › Portal de Trámites
              </a>
            </li>
            <li>
              <a
                href="https://www.penalolen.cl/"
                target="_blank"
                rel="noopener noreferrer"
              >
                › Sitio Municipal
              </a>
            </li>
          </ul>
        </div>

        <div className="muni-footer__columna">
          <h3>AYUDA</h3>
          <ul>
            <li>› Horario presencial: 08:30 a 14:00 hrs.</li>
            {onIrPanel && (
              <li>
                <button
                  type="button"
                  className="muni-footer__boton-link"
                  onClick={onIrPanel}
                >
                  › Panel de funcionarios
                </button>
              </li>
            )}
          </ul>
        </div>

        <div className="muni-footer__columna">
          <h3>¿TIENES DUDAS?</h3>
          <ul>
            <li>
              <strong>Call Center:</strong>{" "}
              <a href="tel:+56224868000">+56 2 2486 8000</a>
            </li>
            <li>
              <strong>Dirección:</strong> Av. Grecia 8735, Peñalolén, Santiago
            </li>
            <li>
              <strong>Email:</strong>{" "}
              <a href="mailto:oirsdigital@penalolen.cl">
                oirsdigital@penalolen.cl
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="muni-footer__base">
        <div className="muni-footer__base-inner">
          <LogoPenalolen variant="blanco" />
          <p>
            Ilustre Municipalidad de Peñalolén · Asistente Virtual MuniChat
          </p>
        </div>
      </div>
    </footer>
  );
}
