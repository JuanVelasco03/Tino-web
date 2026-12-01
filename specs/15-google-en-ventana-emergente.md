# SPEC 15 — Google en ventana emergente

> **Estado:** Implementado
> **Depende de:** SPEC 01, SPEC 14
> **Fecha:** 2026-11-30
> **Objetivo:** Que «Continuar con Google», en el login y al revelar cifras, abra Google en una ventana aparte que se cierra sola al terminar, sin que la pestaña de Tino salga de la pantalla en la que está.

## Por qué existe este spec

Hoy «Continuar con Google» redirige la pestaña entera a Google y la trae de vuelta. Al revelar cifras, el usuario pierde de vista la pantalla y el panel. Además, el viaje de ida y vuelta recarga la aplicación.

Fija estos patrones:

- **La pestaña de Tino no se va.** Google se abre en una ventana emergente (una pestaña nueva en el celular). Al terminar, esa ventana se cierra sola y la pestaña original se actualiza: en el login entra a la aplicación; al revelar, cierra el panel y muestra las cifras.
- **El aviso viaja entre pestañas, no por `window.opener`.** Las páginas de Google cortan el vínculo con la ventana que las abrió (`Cross-Origin-Opener-Policy`). El aviso va por `BroadcastChannel`, que comparte todo lo del mismo origen.
- **El aviso no lleva credenciales.** Solo dice «terminó, bien o mal». La sesión y el permiso de revelado ya quedaron en las cookies, que son del mismo origen. La pestaña original vuelve a pedir la página y el servidor verifica como siempre (RN-20).
- **Si el navegador bloquea la ventana, se usa la redirección de hoy.** Nada se pierde.

No consume cambios de la API ni tiene inventario `N-xx`: es sesión y presentación de la web.
Diseño: no hay referencia en `referencias/`. Se arma con piezas y tokens existentes, como SPEC 14.

## Alcance

**Entra:**

- **Inicio en la ventana:** la ruta `GET /auth/google/iniciar?modo=entrar|revelar[&destino=<ruta>]`. Pide a Supabase la URL de Google (PKCE) y redirige a ella. Al revelar, con `prompt: "select_account"` y `destino` validado con `destinoPermitido` (SPEC 14).
- **Regreso en la ventana:** `/auth/google` y `/auth/revelar` aceptan `ventana=1`. Con él, al terminar no redirigen a la aplicación sino a `/auth/listo?modo=…&resultado=ok|error`.
- **Página `/auth/listo`:** avisa por el canal `tino-auth` y llama a `window.close()`. Si el navegador no deja cerrarla, muestra «Listo. Ya puedes cerrar esta ventana.» (o, con error, «No pudimos confirmar con Google. Cierra esta ventana e inténtalo de nuevo.»).
- **`BotonGoogle` en modo ventana:** al pulsar abre `/auth/google/iniciar…` con `window.open`, sincrónico en el clic. Mientras espera dice «Esperando a Google…» y sigue pulsable, para volver a abrirla. Al recibir el aviso:
  - login, `ok`: `router.replace("/")`;
  - revelar, `ok`: `router.replace(ruta)`, que cierra el panel y pinta las cifras;
  - `error`: el mensaje de hoy («No pudimos entrar con Google. Inténtalo de nuevo.» / «No pudimos confirmar con Google. Inténtalo de nuevo.»).
- **Respaldo:** si `window.open` devuelve `null` (bloqueada), el botón envía la server action de hoy y todo sigue por redirección.
- El acceso con Google por ventana también borra la cookie de revelado (SPEC 14: cada inicio de sesión empieza oculto).
- Muestras en `/estilos` del botón esperando y de `/auth/listo` en sus dos resultados, en ambos modos. Componentes documentados en `.impeccable/design-full.md`.

**Fuera de alcance (specs futuros):**

- Google One Tap o el botón oficial de Google Identity Services.
- Iniciar sesión con correo en una ventana: no sale de la pestaña.
- Detectar que el usuario cerró la ventana sin terminar. Con el vínculo cortado por Google, `popup.closed` no es fiable.
- Cambios en Tino-API.

## Modelo de datos

No introduce tablas, migraciones, endpoints ni variables de entorno.

### Mensaje del canal

```ts
// BroadcastChannel("tino-auth"); solo mismo origen
type AvisoAuth = { modo: "entrar" | "revelar"; resultado: "ok" | "error" };
```

Quien lo recibe valida la forma y descarta cualquier otra cosa. Nunca lleva tokens ni rutas.

### Archivos

```
src/
  domain/autenticacion/ventana.ts (+ .test.ts)   # parsear AvisoAuth, armar las URL de inicio y de regreso
  services/autenticacion.ts                      # iniciarConGoogle con modo ventana
  services/privacidad.ts                         # urlRevelarConGoogle con modo ventana
  app/auth/google/iniciar/route.ts               # pide la URL a Supabase y redirige (en la ventana)
  app/auth/google/route.ts                       # + ventana=1 → /auth/listo
  app/auth/revelar/route.ts                      # + ventana=1 → /auth/listo
  app/auth/listo/page.tsx                        # página de la ventana
  components/acceso/aviso-ventana.tsx            # cliente: avisa y cierra (en /auth/listo)
  components/acceso/boton-google.tsx             # modo ventana + respaldo por redirección
  components/acceso/usar-ventana-google.ts       # abrir, escuchar el canal, limpiar
  components/acceso/formulario-login.tsx         # usa el modo ventana
  components/privacidad/panel-revelar.tsx        # usa el modo ventana
  app/estilos/muestras-privacidad.tsx            # muestras
```

### Flujo

1. Clic en «Continuar con Google» → `window.open("/auth/google/iniciar?modo=revelar&destino=/inversiones", "tino-google", "popup,width=500,height=640")`. La pestaña original se suscribe a `tino-auth`.
2. La ventana carga `/auth/google/iniciar`: `signInWithOAuth` con `redirectTo` `/auth/revelar?destino=…&ventana=1`, que deja el verificador PKCE en las cookies del origen, y redirige a Google.
3. El usuario elige la cuenta. Google → Supabase → `/auth/revelar?…&ventana=1&code=…`: canjea el código, escribe el permiso y redirige a `/auth/listo?modo=revelar&resultado=ok`.
4. `/auth/listo` publica `{ modo: "revelar", resultado: "ok" }` y se cierra.
5. La pestaña original recibe el aviso, deja de escuchar y hace `router.replace(destino)`. El servidor ve la cookie y pinta revelado.

## Plan de implementación

Antes de tocar APIs de Next, leer en `node_modules/next/dist/docs/` las guías de route handlers y de páginas (AGENTS.md).

1. `domain/autenticacion/ventana.ts` con pruebas: `esAvisoAuth`, `urlInicio(modo, destino?)` y `urlRegreso(base, modo, resultado)`. El `destino` se valida con `destinoPermitido`.
2. `app/auth/google/iniciar/route.ts`, y los servicios con el parámetro de ventana (`redirectTo` con `ventana=1`). Sin cambios visibles todavía.
3. `/auth/google` y `/auth/revelar` con `ventana=1` → `/auth/listo`. Página `/auth/listo` y `AvisoVentana`. Prueba manual: abrir `/auth/google/iniciar?modo=entrar` en una pestaña entra y la cierra.
4. `usarVentanaGoogle` y `BotonGoogle` en modo ventana con respaldo. Usarlo en `FormularioLogin`.
5. Usarlo en `PanelRevelar`.
6. `/estilos` y `.impeccable/design-full.md`.

## Criterios de aceptación

- [ ] `npm test`, `npm run lint`, `npx tsc --noEmit` y `npm run build` pasan.
- [ ] En `/login`, «Continuar con Google» abre una ventana aparte. La pestaña de Tino sigue en `/login` mostrando «Esperando a Google…».
- [ ] Al terminar en Google, la ventana se cierra sola y la pestaña original entra a la aplicación sin recargar a mano.
- [ ] Al revelar cifras, la ventana se cierra sola y la pantalla de origen (con su consulta, p. ej. `?inversion=…`) muestra las cifras con «Ocultar cifras · 10 min».
- [ ] Cancelar en Google cierra la ventana y la pestaña original muestra el mensaje de error de hoy.
- [ ] Con las ventanas emergentes bloqueadas, el botón sigue funcionando por redirección, como hoy.
- [ ] En el celular, Google se abre en una pestaña nueva y al terminar vuelve a la de Tino con el mismo resultado.
- [ ] Si el navegador no deja cerrar la ventana, `/auth/listo` muestra «Listo. Ya puedes cerrar esta ventana.».
- [ ] `/auth/google/iniciar?modo=revelar&destino=https://otro.sitio` regresa a `/cuentas` (SPEC 14).
- [ ] Un mensaje en `tino-auth` con otra forma se ignora.
- [ ] Entrar con Google por ventana empieza con las cifras ocultas.
- [ ] `/estilos` muestra el botón esperando y `/auth/listo` en sus dos resultados, en claro y oscuro.

## Decisiones

- **Sí:** ventana emergente con aviso por `BroadcastChannel`. **No:** `window.opener.postMessage`, porque Google corta el vínculo (`Cross-Origin-Opener-Policy`) y el aviso no llegaría.
- **Sí:** el aviso solo dice el resultado; la pestaña vuelve a pedir la página y el servidor verifica las cookies. **No:** pasar tokens por el canal.
- **Sí:** una ruta propia (`/auth/google/iniciar`) abre el flujo dentro de la ventana. **No:** abrir la ventana desde una server action, porque `window.open` tiene que ir en el mismo clic o el navegador la bloquea.
- **Sí:** respaldo por redirección si la ventana se bloquea. **No:** pedir al usuario que permita las ventanas emergentes.
- **Sí:** el botón sigue pulsable mientras espera, para volver a abrir la ventana. **No:** detectar el cierre con `popup.closed`, que no es fiable tras pasar por Google.
- **Sí:** el mismo comportamiento en el login y al revelar (pedido del autor).

## Riesgos

| Riesgo | Mitigación |
|---|---|
| El navegador bloquea la ventana | Respaldo automático por redirección. |
| El navegador no deja cerrar la ventana tras pasar por Google | `/auth/listo` dice que ya se puede cerrar; la pestaña original se actualiza igual. |
| Navegadores sin `BroadcastChannel` | Respaldo con el evento `storage` de `localStorage` (clave efímera, borrada al leerla). Sin ninguno de los dos, se usa la redirección. |
| El usuario cierra la ventana sin terminar | El botón sigue pulsable; vuelve a abrir la ventana o usa la contraseña. |
| Supabase rechaza el regreso con `ventana=1` | Las URL permitidas ya usan `**` (`/auth/google**`, `/auth/revelar**`), que admite la consulta. Se verifica en dev y en producción. |
| Otra pestaña de Tino recibe el aviso | Solo la que está esperando escucha el canal; las demás no están suscritas. |

## Lo que **no** entra en este spec

- One Tap o el botón oficial de Google.
- Detectar el cierre de la ventana.
- Cambios en Tino-API.

Cada uno, si llega, va en su propio spec.
