import { StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";
import Widget from "./Widget";
import estilos from "./widget.css?inline";

const ETIQUETA = "munichat-widget";

/**
 * Web Component del asistente.
 *
 * Shadow DOM para que los estilos del portal no deformen el widget (y el
 * widget no altere el portal). El portal solo necesita:
 *
 *   <munichat-widget api-base="https://api.ejemplo.cl"></munichat-widget>
 */
class MunichatWidget extends HTMLElement {
  private raiz: Root | null = null;

  connectedCallback() {
    if (this.raiz) return;

    const sombra = this.shadowRoot ?? this.attachShadow({ mode: "open" });

    if (!sombra.querySelector("style")) {
      const estilo = document.createElement("style");
      estilo.textContent = estilos;
      sombra.append(estilo);
    }

    let montaje = sombra.querySelector<HTMLDivElement>(".mc-montaje");
    if (!montaje) {
      montaje = document.createElement("div");
      montaje.className = "mc-montaje";
      sombra.append(montaje);
    }

    this.raiz = createRoot(montaje);
    this.raiz.render(
      <StrictMode>
        <Widget apiBase={this.getAttribute("api-base") ?? ""} />
      </StrictMode>
    );
  }

  disconnectedCallback() {
    this.raiz?.unmount();
    this.raiz = null;
  }
}

if (!customElements.get(ETIQUETA)) {
  customElements.define(ETIQUETA, MunichatWidget);
}
