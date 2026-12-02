import { useState, type FormEvent } from "react";
import LogoPenalolen from "./LogoPenalolen";
import MuniFooter from "./MuniFooter";

/**
 * Login del funcionario (US-05).
 *
 * Es una pantalla para el municipio, no para el vecino: el asistente nunca
 * pide cuenta. El modo visual se mantiene al navegar desde el asistente.
 */

interface Props {
  error: string | null;
  cargando: boolean;
  onLogin: (email: string, password: string) => void;
  altoContraste?: boolean;
  onToggleAltoContraste?: () => void;
}

export default function LoginPage({
  error,
  cargando,
  onLogin,
  altoContraste = false,
  onToggleAltoContraste,
}: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!email.trim() || !password) return;
    onLogin(email.trim(), password);
  };

  return (
    <div className="pagina-muni">
      <header className="muni-header">
        <div className="muni-header__inner">
          <div className="muni-header__marca">
            <LogoPenalolen variant="color" />
            <span className="muni-header__etiqueta">Panel de funcionarios</span>
          </div>
          <div className="panel__acciones-cabecera">
            {onToggleAltoContraste && (
              <button
                type="button"
                className="boton-secundario"
                onClick={onToggleAltoContraste}
                aria-pressed={altoContraste}
              >
                Alto contraste
              </button>
            )}
            <a className="enlace-panel" href="/">
              Volver al asistente
            </a>
          </div>
        </div>
      </header>

      <main className="panel">
        <header className="panel__cabecera">
          <div>
            <h1>Panel de funcionarios</h1>
            <p className="subtitulo">Municipalidad de Peñalolén · MuniChat</p>
          </div>
        </header>

        <form className="panel-login" onSubmit={handleSubmit}>
        <h2>Iniciar sesión</h2>
        <p className="panel-login__ayuda">
          Entra con tu usuario municipal para actualizar el catálogo de
          trámites. Los vecinos no necesitan cuenta para consultar.
        </p>

        <label className="campo">
          <span>Correo</span>
          <input
            type="email"
            name="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="funcionario@munichat.cl"
            required
          />
        </label>

        <label className="campo">
          <span>Contraseña</span>
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>

        {error && (
          <p className="panel-login__error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="boton-principal" disabled={cargando}>
          {cargando ? "Entrando…" : "Entrar al panel"}
        </button>
      </form>
    </main>

    <MuniFooter />
  </div>
  );
}
