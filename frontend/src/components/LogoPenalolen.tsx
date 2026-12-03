interface Props {
  variant?: "color" | "blanco";
}

/**
 * Emblema institucional de la Municipalidad de Peñalolén.
 * - "color": imagen oficial de la Municipalidad para cabeceras sobre fondo blanco.
 * - "blanco": silueta en blanco y naranjo para el pie de página azul institucional.
 */
export default function LogoPenalolen({ variant = "color" }: Props) {
  if (variant === "color") {
    return (
      <span className="logo-penalolen">
        <img
          src="/logo-penalolen.png"
          alt="Municipalidad de Peñalolén"
          className="logo-penalolen__img"
        />
      </span>
    );
  }

  return (
    <span className="logo-penalolen logo-penalolen--blanco">
      <svg
        viewBox="0 0 120 44"
        width={110}
        height={40}
        role="img"
        aria-label="Municipalidad de Peñalolén"
      >
        <circle cx="78" cy="18" r="7.5" fill="#f58220" />
        <path
          d="M8 31 L42 12 L68 23 L84 16 L112 31 Z"
          fill="#ffffff"
        />
        <path
          d="M22 31 L52 17 L76 26 L94 20 L112 31 Z"
          fill="#e2ecff"
          opacity={0.85}
        />
        <rect x="8" y="33" width="104" height="3" rx="1.5" fill="#f58220" />
      </svg>
    </span>
  );
}
