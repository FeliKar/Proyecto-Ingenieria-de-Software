/**
 * Portal simulado de trámites.
 *
 * Vite reescribe `/Tramites` y `/Tramites/ver/*` a este mismo HTML; aquí se
 * decide qué página mostrar según la URL. El contenido es local y el widget
 * habla con el backend del repositorio.
 */

// Registra el Web Component <munichat-widget> en todas las páginas del portal.
import "../src/widget/main";

interface PaginaPortal {
  titulo: string;
  html: string;
}

const RUTAS = {
  licencia:
    "/Tramites/ver/solicitud-de-primera-licencia-no-profesional-clase-b-para-mayores-de-18-anos",
  permiso: "/Tramites/ver/pago-permiso-de-circulacion",
  veterinaria: "/Tramites/ver/solicitud-de-atencion-veterinaria",
  inexistente: "/Tramites/ver/registro-de-mascotas",
};

const OFICIAL = {
  licencia:
    "https://tramites.penalolen.cl/Tramites/ver/solicitud-de-primera-licencia-no-profesional-clase-b-para-mayores-de-18-anos",
  permiso:
    "https://tramites.penalolen.cl/Tramites/ver/pago-permiso-de-circulacion",
  veterinaria:
    "https://tramites.penalolen.cl/Tramites/ver/solicitud-de-atencion-veterinaria",
  municipio: "https://www.penalolen.cl/",
};

function migas(items: string[]): string {
  return `
    <nav class="migas" aria-label="Ruta de navegación">
      <a href="/Tramites">Inicio</a>
      ${items.map((item) => `<span aria-hidden="true">/</span><span>${item}</span>`).join("")}
    </nav>
  `;
}

function enlaceOficial(url: string): string {
  return `
    <a
      class="boton boton--primario"
      href="${url}"
      target="_blank"
      rel="noopener noreferrer"
    >
      Ver información oficial <span aria-hidden="true">↗</span>
    </a>
  `;
}

function paginaInicio(): PaginaPortal {
  return {
    titulo: "Trámites y servicios",
    html: `
      <section class="portal-hero">
        <p class="portal-etiqueta">Municipalidad de Peñalolén</p>
        <h1>Trámites y servicios municipales</h1>
        <p>
          Encuentra la información y los canales oficiales para realizar tus
          trámites en la comuna.
        </p>
      </section>

      <section class="portal-seccion" aria-labelledby="destacados">
        <div class="seccion-titulo">
          <h2 id="destacados">Trámites destacados</h2>
          <a href="#canales">Ver canales de atención</a>
        </div>

        <div class="lista-tramites">
          <a class="fila-tramite" href="${RUTAS.licencia}">
            <span class="fila-tramite__icono" aria-hidden="true">B</span>
            <span class="fila-tramite__texto">
              <strong>Primera licencia clase B</strong>
              <small>Licencias de conducir</small>
            </span>
            <span class="fila-tramite__flecha" aria-hidden="true">→</span>
          </a>

          <a class="fila-tramite" href="${RUTAS.permiso}">
            <span class="fila-tramite__icono fila-tramite__icono--naranja" aria-hidden="true">$</span>
            <span class="fila-tramite__texto">
              <strong>Pago de permiso de circulación</strong>
              <small>Vehículos y permisos</small>
            </span>
            <span class="fila-tramite__flecha" aria-hidden="true">→</span>
          </a>

          <a class="fila-tramite" href="${RUTAS.veterinaria}">
            <span class="fila-tramite__icono fila-tramite__icono--teal" aria-hidden="true">🐾</span>
            <span class="fila-tramite__texto">
              <strong>Solicitud de atención veterinaria</strong>
              <small>Salud y tenencia responsable</small>
            </span>
            <span class="fila-tramite__flecha" aria-hidden="true">→</span>
          </a>
        </div>
      </section>

      <section class="portal-seccion" id="canales" aria-labelledby="canales-titulo">
        <div class="seccion-titulo">
          <h2 id="canales-titulo">Canales de atención</h2>
          <p>Atención presencial y telefónica de lunes a viernes.</p>
        </div>
        <div class="rejilla-canales">
          <article class="tarjeta-canal">
            <h3>Dirección de Tránsito</h3>
            <p>Licencias de conducir y permisos de circulación.</p>
          </article>
          <article class="tarjeta-canal">
            <h3>Call center municipal</h3>
            <p><a href="tel:+56224868000">+56 2 2486 8000</a></p>
            <p>Consultas generales y orientación.</p>
          </article>
          <article class="tarjeta-canal">
            <h3>Sitio municipal</h3>
            <p>
              <a
                href="${OFICIAL.municipio}"
                target="_blank"
                rel="noopener noreferrer"
                >www.penalolen.cl</a
              >
            </p>
            <p>Información oficial y noticias de la comuna.</p>
          </article>
        </div>
      </section>
    `,
  };
}

function paginaLicencia(): PaginaPortal {
  return {
    titulo: "Primera licencia clase B",
    html: `
      ${migas(["Trámites", "Licencias de conducir", "Primera licencia clase B"])}

      <article class="detalle-principal">
        <p class="portal-etiqueta">Licencias de conducir</p>
        <h1>Primera licencia clase B</h1>
        <p class="detalle-bajada">
          Solicita por primera vez tu licencia no profesional clase B para
          conducir vehículos particulares.
        </p>

        <section class="bloque-detalle" aria-labelledby="descripcion">
          <h2 id="descripcion">Descripción</h2>
          <p>
            El trámite se realiza en la Dirección de Tránsito y Transporte
            Público de la Municipalidad de Peñalolén.
          </p>
        </section>

        <section class="bloque-detalle" aria-labelledby="donde">
          <h2 id="donde">¿Dónde se realiza?</h2>
          <p>
            Dirección de Tránsito y Transporte Público, Municipalidad de
            Peñalolén. Revisa los horarios de atención en el sitio oficial.
          </p>
        </section>

        <section class="bloque-detalle" aria-labelledby="mas-informacion">
          <h2 id="mas-informacion">Más información</h2>
          <p>
            Consulta los requisitos, pasos y vigencia en el sitio oficial del
            municipio.
          </p>
          ${enlaceOficial(OFICIAL.licencia)}
        </section>
      </article>
    `,
  };
}

function paginaPermiso(): PaginaPortal {
  return {
    titulo: "Pago de permiso de circulación",
    html: `
      ${migas(["Trámites", "Vehículos y permisos", "Pago de permiso de circulación"])}

      <article class="detalle-principal">
        <p class="portal-etiqueta">Vehículos y permisos</p>
        <h1>Pago de permiso de circulación</h1>
        <p class="detalle-bajada">
          Paga el permiso de circulación de tu vehículo en la comuna de
          Peñalolén.
        </p>

        <section class="bloque-detalle" aria-labelledby="casos">
          <h2 id="casos">Casos</h2>
          <div class="casos">
            <article class="caso">
              <span class="caso__numero" aria-hidden="true">1</span>
              <h3>Primera vez</h3>
              <p>
                Para inscribir el permiso de circulación de un vehículo que se
                registra por primera vez en la comuna.
              </p>
            </article>
            <article class="caso">
              <span class="caso__numero" aria-hidden="true">2</span>
              <h3>Renovación</h3>
              <p>
                Para renovar el permiso de circulación de un vehículo que ya
                está inscrito en la comuna.
              </p>
            </article>
          </div>
        </section>

        <section class="bloque-detalle" aria-labelledby="mas-informacion">
          <h2 id="mas-informacion">Más información</h2>
          <p>
            Revisa los requisitos y el proceso en el sitio oficial del
            municipio.
          </p>
          ${enlaceOficial(OFICIAL.permiso)}
        </section>
      </article>
    `,
  };
}

function paginaVeterinaria(): PaginaPortal {
  return {
    titulo: "Solicitud de atención veterinaria",
    html: `
      ${migas(["Trámites", "Salud y tenencia responsable", "Atención veterinaria"])}

      <article class="detalle-principal">
        <p class="portal-etiqueta">Salud y tenencia responsable</p>
        <h1>Solicitud de atención veterinaria</h1>
        <p class="detalle-bajada">
          Solicita atención veterinaria municipal para tu mascota.
        </p>

        <section class="bloque-detalle" aria-labelledby="informacion">
          <h2 id="informacion">Información del trámite</h2>
          <p>
            Este trámite se gestiona directamente en el sitio oficial del
            municipio. Allí encontrarás los requisitos, pasos y fechas
            actualizados.
          </p>
          ${enlaceOficial(OFICIAL.veterinaria)}
        </section>
      </article>
    `,
  };
}

function paginaInexistente(): PaginaPortal {
  return {
    titulo: "Página no encontrada",
    html: `
      ${migas(["Trámites", "Página no encontrada"])}

      <article class="detalle-principal">
        <p class="portal-etiqueta">Error 404</p>
        <h1>Página no encontrada</h1>
        <p class="detalle-bajada">
          La página que buscas no existe o fue movida.
        </p>

        <div class="acciones-detalle">
          <a class="boton boton--primario" href="/Tramites">
            Volver al inicio
          </a>
          <a
            class="boton boton--secundario"
            href="${OFICIAL.municipio}"
            target="_blank"
            rel="noopener noreferrer"
          >
            Ir al sitio municipal <span aria-hidden="true">↗</span>
          </a>
        </div>

        <p class="detalle-nota">
          Si necesitas ayuda, llama al
          <a href="tel:+56224868000">+56 2 2486 8000</a>.
        </p>
      </article>
    `,
  };
}

const PAGINAS: Record<string, PaginaPortal> = {
  "solicitud-de-primera-licencia-no-profesional-clase-b-para-mayores-de-18-anos":
    paginaLicencia(),
  "pago-permiso-de-circulacion": paginaPermiso(),
  "solicitud-de-atencion-veterinaria": paginaVeterinaria(),
  "registro-de-mascotas": paginaInexistente(),
};

function slugActual(): string | null {
  const coincidencia = window.location.pathname.match(
    /\/Tramites\/ver\/([^/]+)/i
  );
  return coincidencia ? coincidencia[1].toLowerCase() : null;
}

const slug = slugActual();
const pagina = slug ? PAGINAS[slug] ?? paginaInexistente() : paginaInicio();

document.title = `${pagina.titulo} | Municipalidad de Peñalolén`;

const principal = document.querySelector<HTMLElement>("#contenido");
if (principal) principal.innerHTML = pagina.html;
