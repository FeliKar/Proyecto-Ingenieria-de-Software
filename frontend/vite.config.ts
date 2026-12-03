import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import basicSsl from '@vitejs/plugin-basic-ssl'
import { defineConfig, type Plugin } from 'vite'

/**
 * Portal simulado de la demo.
 *
 * En modo demo, Vite sirve `demo/portal.html` también en las rutas del portal
 * (`/Tramites` y `/Tramites/ver/<slug>`) para que el widget lea una URL y un
 * título reales, sin tocar el sitio municipal.
 */
function portalDemo(): Plugin {
  return {
    name: 'munichat-portal-demo',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const original = (req.url ?? '/').split('?')[0]
        const ruta = original.replace(/\/+$/, '') || '/'

        // El acceso corto de la demo abre directo el portal, sin una landing
        // aparte que delate que se trata de una demostración.
        if (ruta === '/demo') {
          res.statusCode = 302
          res.setHeader('Location', '/Tramites')
          res.end()
          return
        }

        const esPortal =
          ruta === '/Tramites' || /^\/Tramites\/ver\/[^/]+$/.test(ruta)

        if (!esPortal) return next()

        try {
          const html = readFileSync(
            resolve(server.config.root, 'demo/portal.html'),
            'utf8'
          )
          const transformado = await server.transformIndexHtml(
            original || '/Tramites',
            html
          )
          res.statusCode = 200
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.end(transformado)
        } catch (error) {
          next(error)
        }
      })
    },
  }
}

// HTTPS local con certificado autofirmado: el navegador solo permite el
// micrófono y el reconocimiento de voz en contextos seguros fuera de localhost
// (por ejemplo, desde el celular en la red local durante la demo).
// Aceptar el aviso del certificado la primera vez: "Avanzado → Continuar".
export default defineConfig(({ mode }) => ({
  // La demo corre en HTTP local para no depender del certificado autofirmado.
  plugins: [react(), ...(mode === 'demo' ? [portalDemo()] : [basicSsl()])],
  server: {
    // Escucha en todas las interfaces (IPv4 e IPv6) y en la red local. Sin esto
    // Vite queda solo en [::1] y algunos navegadores fallan con "conexión
    // rechazada" al resolver localhost como 127.0.0.1.
    host: true,
    // La API se sirve en el mismo origen (http(s)://<host>:5173/api/...) y Vite
    // la reenvía al backend. Así se evita contenido mixto y el celular no
    // necesita alcanzar el puerto 3001.
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
}))
