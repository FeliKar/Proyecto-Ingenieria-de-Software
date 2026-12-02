/**
 * Portal simulado para la demo local.
 *
 * Vite reescribe `/Tramites` y `/Tramites/ver/*` a este mismo HTML; aquí se
 * decide qué página mostrar según la URL. No hay llamadas a red: el contenido
 * es local y el widget habla con el backend del repositorio.
 */

// Registra el Web Component <munichat-widget> en todas las páginas del portal.
import "../src/widget/main";

interface PaginaDemo {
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

function migas(items: string[]): string {
  return `
    <nav class="migas" aria-label="Ruta de navegación">
      <a href="/Tramites">Inicio</a>
      ${items.map((item) => `<span aria-hidden="true">/</span><span>${item}</span>`).join("")}
    </nav>
  `;
}

function ayudaLateral(): string {
  return `
    <aside class="panel-ayuda" aria-labelledby="ayuda-titulo">
      <h2 id="ayuda-titulo">¿Tienes dudas?</h2>
      <p>
        MuniChat puede explicarte los requisitos y pasos de este trámite. Abre
        el botón flotante de la esquina inferior derecha.
      </p>
      <p class="panel-ayuda__nota">
        Si el asistente no tiene información confiable, te deriva al canal
        oficial.
      </p>
    </aside>
  `;
}

function paginaInicio(): PaginaDemo {
  return {
    titulo: "Trámites y servicios municipales",
    html: `
      <section class="portal-hero">
        <p class="demo-kicker">Portal de trámites</p>
        <h1>Trámites y servicios municipales</h1>
        <p>
          Encuentra la información y los canales oficiales para realizar tus
          trámites en la Municipalidad de Peñalolén.
        </p>
        <div class="portal-hero__acciones">
          <a class="boton boton--primario" href="${RUTAS.licencia}">
            Ver licencia clase B
          </a>
          <a class="boton boton--secundario" href="#tramites-destacados">
            Explorar trámites
          </a>
        </div>
      </section>

      <section class="portal-seccion" id="tramites-destacados" aria-labelledby="destacados">
        <div class="seccion-titulo">
          <h2 id="destacados">Trámites destacados</h2>
          <p>Estos son los casos preparados para la demostración.</p>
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

          <a class="fila-tramite" href="${RUTAS.inexistente}">
            <span class="fila-tramite__icono fila-tramite__icono--gris" aria-hidden="true">?</span>
            <span class="fila-tramite__texto">
              <strong>Registro de mascotas</strong>
              <small>Página de prueba sin información</small>
            </span>
            <span class="fila-tramite__flecha" aria-hidden="true">→</span>
          </a>
        </div>
      </section>

      <section class="portal-seccion" aria-labelledby="canales">
        <div class="seccion-titulo">
          <h2 id="canales">Canales de atención</h2>
          <p>Atención presencial y telefónica de lunes a viernes.</p>
        </div>
        <div class="rejilla-canales">
          <article class="tarjeta-canal">
            <h3>Dirección de Tránsito</h3>
            <p>Licencias de conducir y permisos de circulación.</p>
          </article>
          <article class="tarjeta-canal">
            <h3>Call center municipal</h3>
            <p>+56 2 2486 8000</p>
            <p>Consultas generales y orientación.</p>
          </article>
          <article class="tarjeta-canal">
            <h3>Sitio municipal</h3>
            <p>Información oficial y noticias de la comuna.</p>
          </article>
        </div>
      </section>
    `,
  };
}

function paginaLicencia(): PaginaDemo {
  return {
    titulo: "Primera licencia clase B",
    html: `
      ${migas(["Trámites", "Licencias de conducir", "Primera licencia clase B"])}

      <div class="detalle-grid">
        <article class="detalle-principal">
          <p class="demo-kicker">Licencias de conducir</p>
          <h1>Primera licencia clase B</h1>
          <p class="detalle-bajada">
            Solicita por primera vez tu licencia no profesional clase B para
            conducir vehículos particulares.
          </p>

          <section class="bloque-detalle" aria-labelledby="descripcion">
            <h2 id="descripcion">Descripción del trámite</h2>
            <p>
              Este trámite se realiza en la Dirección de Tránsito y Transporte
              Público de la Municipalidad de Peñalolén. Antes de asistir,
              revisa los requisitos, los pasos y la vigencia de la licencia.
            </p>
          </section>

          <section class="bloque-detalle" id="requisitos" aria-labelledby="que-necesitas">
            <h2 id="que-necesitas">¿Qué necesitas?</h2>
            <p>
              MuniChat puede mostrarte la ficha completa con requisitos, pasos y
              vigencia. Abre el botón flotante de la esquina inferior derecha:
              el asistente reconocerá esta página y responderá por ti.
            </p>
          </section>

          <section class="bloque-detalle" aria-labelledby="donde">
            <h2 id="donde">¿Dónde se realiza?</h2>
            <p>
              Dirección de Tránsito y Transporte Público, Municipalidad de
              Peñalolén. Revisa los horarios de atención en el sitio oficial.
            </p>
          </section>

          <p class="aviso-demo">
            Página simulada para la demo. La ficha del trámite la entrega
            MuniChat desde el backend local.
          </p>
        </article>

        ${ayudaLateral()}
      </div>
    `,
  };
}

function paginaPermiso(): PaginaDemo {
  return {
    titulo: "Pago de permiso de circulación",
    html: `
      ${migas(["Trámites", "Vehículos y permisos", "Pago de permiso de circulación"])}

      <div class="detalle-grid">
        <article class="detalle-principal">
          <p class="demo-kicker">Vehículos y permisos</p>
          <h1>Pago de permiso de circulación</h1>
          <p class="detalle-bajada">
            Paga el permiso de circulación de tu vehículo en la comuna de
            Peñalolén.
          </p>

          <section class="bloque-detalle" aria-labelledby="dos-casos">
            <h2 id="dos-casos">Elige tu caso</h2>
            <p>
              Este trámite tiene dos versiones. MuniChat te pregunta cuál
              necesitas antes de responder, para no entregarte información del
              caso equivocado.
            </p>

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

          <section class="bloque-detalle" aria-labelledby="como-continuar">
            <h2 id="como-continuar">¿Cómo continuar?</h2>
            <p>
              Abre MuniChat desde el botón flotante. El asistente reconocerá
              esta página y te pedirá elegir entre primera vez y renovación.
            </p>
          </section>

          <p class="aviso-demo">
            Página simulada para la demo. Las dos opciones existen en el
            catálogo local de MuniChat.
          </p>
        </article>

        ${ayudaLateral()}
      </div>
    `,
  };
}

function paginaVeterinaria(): PaginaDemo {
  return {
    titulo: "Solicitud de atención veterinaria",
    html: `
      ${migas(["Trámites", "Salud y tenencia responsable", "Atención veterinaria"])}

      <div class="detalle-grid">
        <article class="detalle-principal">
          <p class="demo-kicker">Salud y tenencia responsable</p>
          <h1>Solicitud de atención veterinaria</h1>
          <p class="detalle-bajada">
            Solicita atención veterinaria municipal para tu mascota.
          </p>

          <section class="bloque-detalle" aria-labelledby="veterinaria-info">
            <h2 id="veterinaria-info">Información del trámite</h2>
            <p class="aviso-solo-enlace">
              Este trámite se gestiona directamente en el sitio oficial del
              municipio. Allí encontrarás los requisitos, pasos y fechas
              actualizados.
            </p>
            <p>
              El catálogo de MuniChat solo registra el nombre y el enlace
              oficial de este trámite. Por eso el asistente no inventa
              requisitos ni pasos: te muestra el enlace para que revises la
              información vigente.
            </p>
          </section>

          <section class="bloque-detalle" aria-labelledby="veterinaria-ayuda">
            <h2 id="veterinaria-ayuda">¿Necesitas orientación?</h2>
            <p>
              Abre MuniChat y consulta por atención veterinaria. Si no hay ficha
              completa, el asistente te derivará al enlace oficial.
            </p>
          </section>

          <p class="aviso-demo">
            Página simulada para la demo. No se agregan requisitos que no estén
            en la fuente oficial.
          </p>
        </article>

        ${ayudaLateral()}
      </div>
    `,
  };
}

function paginaInexistente(): PaginaDemo {
  return {
    titulo: "Página no encontrada",
    html: `
      ${migas(["Trámites", "Página no encontrada"])}

      <div class="detalle-grid">
        <article class="detalle-principal">
          <p class="demo-kicker">Demostración de abstención</p>
          <h1>No encontramos este trámite</h1>
          <p class="detalle-bajada">
            La página <strong>/Tramites/ver/registro-de-mascotas</strong> no
            existe en el catálogo de la demo.
          </p>

          <section class="bloque-detalle" aria-labelledby="que-hace-munichat">
            <h2 id="que-hace-munichat">¿Qué hace MuniChat en este caso?</h2>
            <p>
              Si el asistente no encuentra información confiable, no inventa una
              respuesta. Se abstiene y deriva al canal oficial de la
              municipalidad.
            </p>
            <p>
              Abre el widget desde el botón flotante para ver la abstención y
              las vías de contacto.
            </p>
          </section>

          <div class="acciones-detalle">
            <a class="boton boton--primario" href="/Tramites">
              Volver a trámites
            </a>
            <a class="boton boton--secundario" href="/demo/">
              Volver a la demo
            </a>
          </div>
        </article>

        ${ayudaLateral()}
      </div>
    `,
  };
}

const PAGINAS: Record<string, PaginaDemo> = {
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

// Marca el escenario activo en la barra de demo.
for (const enlace of document.querySelectorAll<HTMLAnchorElement>("[data-escenario]")) {
  if (enlace.pathname === window.location.pathname) {
    enlace.setAttribute("aria-current", "page");
  }
}
