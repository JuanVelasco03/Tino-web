# SPEC 14 — Cifras ocultas de inversiones y patrimonio

> **Estado:** Implementado
> **Depende de:** SPEC 01, SPEC 03, SPEC 05, SPEC 07, SPEC 10, SPEC 12
> **Fecha:** 2026-11-30
> **Objetivo:** Que las cifras de inversiones y patrimonio lleguen siempre ocultas («••••») desde el servidor y solo se vean durante 10 minutos tras volver a identificarse con el proveedor (contraseña o Google).

## Por qué existe este spec

Las pantallas muestran a simple vista el valor de las inversiones y el patrimonio. Basta que alguien mire la pantalla, o que use la sesión abierta, para conocer el monto acumulado.

Fija estos patrones:

- **Oculto por defecto, nunca guardado en visible.** Cada inicio de sesión empieza oculto. Lo único que se guarda en el dispositivo es un permiso temporal de «revelado», firmado y de 10 minutos.
- **El servidor no envía lo oculto.** Ocultar no es CSS. Con las cifras ocultas, los datos se redactan antes de llegar a los componentes. Las cifras no aparecen en el HTML, en la carga de React (RSC) ni en DevTools.
- **Revelar es volver a identificarse con el proveedor (RN-20).** Tino no guarda PIN ni contraseña. Revelar exige la contraseña de Supabase o volver a pasar por Google.
- **Tipo propio con `null`.** Los modelos redactados llevan sus cifras en `null` y la marca `oculto: true`. TypeScript obliga a cada componente a cubrir el caso.

Este spec no consume cambios de la API ni tiene inventario `N-xx` en `../Tino-API/specs/necesidades/`: es presentación y sesión de la web. La API sigue devolviendo las cifras a quien porta el token (ver Riesgos).
Diseño: no hay referencia en `referencias/`. Por decisión del autor, el spec lo define con piezas y tokens existentes del sistema de diseño.

## Alcance

**Entra:**

- **Permiso de revelado:** cookie `tino_revelado` httpOnly, firmada con HMAC-SHA256 con la clave nueva `CLAVE_REVELADO` (solo servidor), ligada al usuario y con vencimiento a los 10 minutos.
- **Revelar con contraseña** si la cuenta tiene identidad `email`, y **revelar con Google** si tiene identidad `google`. Con las dos, se ofrecen ambas.
- **Ocultar antes de tiempo:** borra la cookie.
- Al vencer, la pantalla vuelve sola a «••••».
- `entrar`, el acceso con Google y `cerrarSesion` borran la cookie: siempre se empieza oculto.
- **Redacción en el servidor**, con las cifras ocultas, en:
  - **Cuentas** (`/cuentas`): saldo y detalle de las filas de inversión, total «Activos» y cierre de patrimonio. Las demás filas y los pasivos se ven.
  - **Inversiones** (`/inversiones`): valor de mercado, costo, rendimiento y %, en cifras y en la tabla. Cantidad, costo promedio, valor, efectivo, valores del selector de inversiones, y monto, cantidad y precio por unidad de las operaciones. Se ven los nombres, los símbolos, el precio de mercado, la nota de cotización y la TRM.
  - **Resumen** (`/resumen`): «Patrimonio neto» (serie y cifras), «Cambio del mes» y el patrimonio de «Día uno». Ingresos, gastos y categorías se ven.
  - **Metas** (`/metas` y su detalle): en las metas sobre una cuenta de inversión, avance, falta, porcentaje, ritmo, historial de valores y valor de mercado. También el avance total de la lista si incluye alguna de esas metas.
  - **Captura rápida:** el saldo de las fichas de cuentas de inversión.
- **Control `ControlCifras`** en la cabecera de Cuentas, Inversiones, Resumen y Metas:
  - oculto: «Revelar cifras», con ícono de ojo;
  - revelado: «Ocultar cifras · 9 min», con ojo tachado y los minutos restantes.
- **Panel `PanelRevelar`** (`?revelar=1`), un `PanelLateral` con la contraseña y/o «Continuar con Google».
- **`CifraOculta`:** «••••» en la tipografía de cifras, con `aria-label="Cifra oculta"`.
- Mientras esté oculto, editar una operación de inversión muestra «Revela las cifras para editar esta operación.», porque su cantidad y su monto no llegaron al navegador. Registrar operaciones nuevas sí se puede.
- Muestras en `/estilos` (ambos modos y ambos estados). Componentes nuevos documentados en `.impeccable/design-full.md` y en el mapa de `DESIGN.md`.

**Fuera de alcance (specs futuros):**

- PIN propio o biometría. Chocan con RN-20 y exigen la API.
- Ocultar montos de movimientos sueltos en `/movimientos`, como el fondeo de una inversión, o de bancos, tarjeta y deudas.
- Preferencia sincronizada entre dispositivos (perfil en la API).
- Revelar una sola cifra o elegir la duración del revelado.
- Impedir que la API devuelva cifras a un token válido. La API no cambia.
- Cierre de sesión por inactividad.

## Modelo de datos

Este spec no introduce tablas, migraciones ni endpoints. Introduce una cookie, una variable de entorno y tipos redactados en la web.

### Variable de entorno

- `CLAVE_REVELADO`: 32 bytes en base64, solo servidor, sin prefijo `NEXT_PUBLIC_` (REGLAS §4).
- Se lee en `src/lib/env-servidor.ts` con `claveRevelado()`, solo al firmar o verificar.
- Si falta y hay que usarla, se lanza el mismo error que las demás variables requeridas.
- Va vacía en `.env.example`, con la orden para generarla.

### Cookie `tino_revelado`

```ts
// valor: `${usuarioId}.${venceMs}.${firma}`
// firma = base64url(HMAC-SHA256(CLAVE_REVELADO, `${usuarioId}.${venceMs}`))
// opciones: httpOnly, secure en producción, sameSite "lax", path "/", maxAge 600
type PermisoRevelado = { usuarioId: string; vence: Date };
```

Es válida solo si se cumplen todas:

- la firma coincide, comparada en tiempo constante (`timingSafeEqual`);
- `usuarioId` es el `sub` de la sesión actual;
- `ahora < vence ≤ ahora + 10 min`.

Cualquier otro caso cuenta como oculto. Nunca es un error.

### Estado que reciben las páginas

```ts
// src/services/privacidad.ts
type EstadoCifras = { revelado: false } | { revelado: true; hasta: string }; // hasta: ISO 8601 UTC
```

### Tipos redactados

Las funciones puras de `src/domain/privacidad/redactar.ts` reciben el modelo de la web y devuelven el mismo modelo con las cifras de inversión en `null` y `oculto: true` en la raíz. Revelado, devuelven el modelo con `oculto: false`.

- Los campos `bigint` afectados pasan a `bigint | null` en el tipo que reciben los componentes.
- Algunos campos ya eran anulables (por ejemplo `avance` de metas, o una cifra en COP sin TRM). Ahí `oculto` distingue «oculto» de «sin dato».
- Ninguna cifra redactada se reemplaza por `0n`.

Funciones:

- `redactarCuentas(lista: ListaCuentas, oculto)`: en las cuentas `tipo === "inversion"`, `saldo` e `inversion.{efectivo, valorMercado}`. También `activos.total` y `patrimonioNeto`.
- `redactarInversiones(inversiones, oculto)` y `redactarInversion(detalle, oculto)`:
  - todas las cifras de la cuenta, de cada posición y del efectivo;
  - se conservan `precio`, `precioOrigen`, `precioFecha`, `precioCotizadoEn`, `precioVencido`, `cotizacion`, `clase`, símbolo, nombre y `trm`.
- `redactarOperaciones(operaciones, oculto)`: `monto`, `cantidad` y el precio por unidad.
- `redactarResumen(resumen, oculto)`: `patrimonio` completo (serie, hoy, inicio, fin) y `cambioDelMes`.
- `redactarMetas(metas, oculto)` y `redactarMeta(detalle, oculto)`:
  - en las metas con `cuenta.tipo === "inversion"`: `avance`, `falta`, `porcentaje`, montos de `ritmo`, `historial` de valores e `inversion.valorMercado`;
  - `totales.avance` si alguna activa es de inversión.
- `redactarCaptura(captura, oculto)`: `saldo` de las cuentas `tipo === "inversion"`.

Quien redacta es la página o la acción de servidor, justo después de pedir los datos al servicio y antes de pasarlos a un componente. Una acción de servidor que devuelve datos al cliente (`cargarCaptura`) redacta igual.

### Archivos

```
src/
  lib/env-servidor.ts                         # + claveRevelado()
  lib/permiso-revelado.ts (+ .test.ts)        # firmar, verificar (node:crypto); solo servidor
  domain/privacidad/redactar.ts (+ .test.ts)  # redactar* puros
  domain/privacidad/destino.ts (+ .test.ts)   # destino permitido tras Google
  services/privacidad.ts                      # estadoCifras, revelarConContrasena, urlRevelarConGoogle, completarRevelarConGoogle, ocultar
  services/autenticacion.ts                   # entrar y Google borran la cookie
  repositories/supabase/autenticacion.ts      # identidades de la sesión; OAuth con prompt
  app/(aplicacion)/privacidad/acciones.ts     # acciones revelar y ocultar
  app/auth/revelar/route.ts                   # regreso de Google al revelar
  app/(aplicacion)/{cuentas,inversiones,resumen,metas}/page.tsx  # estado + redacción + panel
  app/(aplicacion)/captura/acciones.ts        # redacta cargarCaptura
  components/privacidad/cifra-oculta.tsx
  components/privacidad/control-cifras.tsx    # cliente: botón, minutos, refresco al vencer
  components/privacidad/panel-revelar.tsx
  components/cuentas/*, inversiones/*, resumen/*, metas/*, captura/ficha-cuenta.tsx  # pintan null + oculto
  app/estilos/muestras-privacidad.tsx
.env.example                                  # + CLAVE_REVELADO
```

### Flujo

- **Pintar.** La página llama a `estadoCifras()`, que lee la cookie con `cookies()` de `next/headers` y la sesión con `getClaims()`. Luego pide los datos, redacta según `revelado` y pasa a los componentes el modelo redactado y el `EstadoCifras`.
- **Revelar con contraseña:**
  - la acción recibe la contraseña y llama a `signInWithPassword` con el correo de la sesión;
  - si es correcta, escribe la cookie y revalida la ruta;
  - si no, muestra «Contraseña incorrecta.» bajo el campo;
  - la contraseña nunca se guarda ni se registra en el log.
- **Revelar con Google:**
  - la acción pide `signInWithOAuth` con `redirectTo` `/auth/revelar?destino=<ruta>` y `queryParams: { prompt: "select_account" }`;
  - `/auth/revelar` canjea el código, valida `destino` con la lista permitida (`/cuentas`, `/inversiones`, `/resumen`, `/metas`; cualquier otro → `/cuentas`), escribe la cookie y redirige;
  - si falla: `destino?revelar=1&error=google`.
- **Ocultar:** la acción borra la cookie y revalida.
- **Vencer:** `ControlCifras` programa `router.refresh()` para `hasta`. El servidor ve el permiso vencido y pinta oculto.

## Plan de implementación

Antes de tocar APIs de Next, leer en `node_modules/next/dist/docs/` las guías de `cookies`, server actions y route handlers (AGENTS.md).

1. `CLAVE_REVELADO`: `claveRevelado()` en `env-servidor.ts` y la variable en `.env.example`. Después `lib/permiso-revelado.ts`, con `firmar(usuarioId, vence)` y `verificar(valor, usuarioId, ahora)`. Pruebas:
   - un permiso recién firmado se acepta;
   - se rechazan una firma alterada, otro usuario, un permiso vencido, uno que vence en más de 10 minutos y un valor mal formado.
2. `services/privacidad.ts`, con `estadoCifras`, `revelarConContrasena` y `ocultar`. Repositorio de autenticación: identidades de la sesión (`app_metadata.providers`) y correo. En `entrar` y en `cerrarSesion`, borrar la cookie. Nada cambia en pantalla todavía.
3. `CifraOculta`, `ControlCifras` y `PanelRevelar` (solo contraseña), más las acciones de `app/(aplicacion)/privacidad/acciones.ts`. Montarlos en la cabecera de `/cuentas`. Prueba manual: revelar con la contraseña escribe la cookie, y «Ocultar» la borra.
4. `redactarCuentas` con pruebas. Componentes de Cuentas con `null` + `oculto` (`FilaCuenta`, `GrupoCuentas`, `CierrePatrimonio`). `/cuentas` redacta. Desde este paso, Cuentas nace oculta.
5. `redactarInversiones`, `redactarInversion` y `redactarOperaciones`, con pruebas. Componentes de inversiones: `CifrasInversion`, `TablaPosiciones`, `SelectorInversiones`, `ListaOperaciones`, y el mensaje de edición bloqueada en `PanelOperacion`. `/inversiones` redacta y monta el control.
6. `redactarResumen` con pruebas. `PatrimonioNeto`, `CambioDelMes` y `DiaUno` con oculto: bloque con `CifraOculta` y sin la gráfica. `/resumen` redacta y monta el control.
7. `redactarMetas` y `redactarMeta` con pruebas. `ListaMetas`, `DetalleMeta` y `BarraAvance` con oculto (barra sin relleno y `CifraOculta`). `/metas` y su detalle redactan y montan el control.
8. `redactarCaptura` con pruebas. `cargarCaptura` redacta, y `FichaCuenta` pinta `CifraOculta` en las inversiones.
9. Revelar con Google:
   - `domain/privacidad/destino.ts` con pruebas;
   - `urlRevelarConGoogle` y `completarRevelarConGoogle`;
   - `app/auth/revelar/route.ts`;
   - el botón en `PanelRevelar`;
   - el acceso con Google borra la cookie;
   - agregar `<origen>/auth/revelar**` a las URL de redirección permitidas de Supabase Auth (paso manual del autor, en dev y en producción).
10. `/estilos`: `muestras-privacidad.tsx` con `CifraOculta`, `ControlCifras` en ambos estados, `PanelRevelar` (contraseña, Google y ambos) y una fila de Cuentas y una de posiciones redactadas, en claro y oscuro. Entradas en `.impeccable/design-full.md` y en el mapa de `DESIGN.md`.

## Criterios de aceptación

- [ ] `npm test` y `npm run lint` pasan, y `npx tsc --noEmit` no da errores.
- [ ] Al entrar con correo o con Google, `/cuentas`, `/inversiones`, `/resumen` y `/metas` muestran «••••» en las cifras del alcance.
- [ ] Con las cifras ocultas, el HTML de `/cuentas` (`curl` con las cookies de sesión, sin `tino_revelado`) no contiene el valor de mercado de ninguna inversión, ni formateado (`18.664,05`, `65.295.432`) ni crudo (`1866405`, `65295432`). Tampoco el total «Activos» ni el patrimonio.
- [ ] Lo mismo para el HTML de `/inversiones` (cantidades, costo, valor, efectivo) y para la respuesta de `cargarCaptura`.
- [ ] Con las cifras ocultas, los saldos de bancos, efectivo y tarjeta, el total de pasivos, los ingresos y gastos del resumen y los precios de mercado de inversiones se ven igual que hoy.
- [ ] «Revelar cifras» con la contraseña correcta muestra todas las cifras, y el control dice «Ocultar cifras · 10 min» o «· 9 min».
- [ ] Con una contraseña incorrecta, el panel muestra «Contraseña incorrecta.» y las cifras siguen ocultas.
- [ ] Una cuenta que solo entra con Google ve «Continuar con Google» y no el campo de contraseña. Al volver de Google queda en la misma pantalla con las cifras visibles.
- [ ] A los 10 minutos de revelar, la pantalla abierta vuelve a «••••» sin recargar a mano.
- [ ] «Ocultar cifras» vuelve a «••••» al instante, y una recarga sigue oculta.
- [ ] Cerrar sesión y volver a entrar antes de los 10 minutos empieza oculto.
- [ ] Una cookie `tino_revelado` editada a mano (otra firma, otro usuario o un vencimiento lejano) se ignora: sigue oculto.
- [ ] `/auth/revelar?destino=https://otro.sitio` redirige a `/cuentas`.
- [ ] Con las cifras ocultas, editar una operación de inversión muestra «Revela las cifras para editar esta operación.», y registrar una compra nueva funciona.
- [ ] Ningún componente pinta `0` en lugar de una cifra oculta.
- [ ] `CLAVE_REVELADO` no aparece en ningún archivo que lleve `"use client"` ni en variables `NEXT_PUBLIC_`.
- [ ] `/estilos` muestra los componentes nuevos en claro y oscuro.

## Decisiones

- **Sí:** revelar es volver a identificarse con el proveedor (contraseña de Supabase o Google). **No:** PIN guardado en la API, porque es una contraseña que Tino almacena (RN-20) y exige enmendar REGLAS, migración y spec de la API. **No:** PIN solo en el dispositivo: basta borrar la cookie para crear uno nuevo.
- **Sí:** el servidor redacta antes de pintar. **No:** ocultar con CSS o desenfoque, porque las cifras quedarían en el HTML, en la carga de React y en DevTools.
- **Sí:** siempre empieza oculto, y el permiso de revelado dura 10 minutos. **No:** recordar el estado visible. **No:** hasta cerrar el navegador, porque una pestaña olvidada quedaría visible. **No:** ocultar en cada cambio de pantalla, que se vuelve molesto.
- **Sí:** cookie firmada con HMAC y clave propia (`CLAVE_REVELADO`), ligada al usuario. **No:** deducir el revelado del momento de autenticación del token, porque justo después de entrar quedaría visible salvo con otra cookie, y es más frágil.
- **Sí:** solo inversiones y patrimonio (Cuentas, Inversiones, Resumen, Metas sobre inversión y fichas de captura). **No:** ocultar todas las cifras de la app, porque registrar gastos y ver bancos sigue siendo lo diario (REGLAS §1, diez segundos).
- **Sí:** el total «Activos» y el patrimonio se ocultan enteros. **No:** mostrar el total sin inversiones, que parecería el total real y exigiría un cálculo nuevo de la API (REGLAS §5).
- **Sí:** en Inversiones se ven nombres, símbolos, precio de mercado y cotización, porque el precio es público y no revela tenencias. Se ocultan las cantidades: cantidad × precio público daría el valor.
- **Sí:** tipo propio con `null` y la marca `oculto` en la raíz. **No:** ceros más una bandera, porque un componente que olvide la bandera mostraría `0` sin que TypeScript avise.
- **Sí:** el control va en la cabecera de cada pantalla afectada, junto a las cifras. **No:** un control global en el menú, menos visible donde importa.
- **Sí:** la captura oculta el saldo de las fichas de inversión, para que abrirla no muestre el valor de eToro. Los montos de movimientos sueltos se siguen viendo (fuera de alcance).
- **Sí:** Google con `prompt: "select_account"`, para que revelar pida al menos elegir la cuenta. **Sí:** `destino` limitado a cuatro rutas, contra la redirección abierta.
- **Sí:** el diseño sale del sistema actual, sin referencia en `referencias/`, por decisión del autor.
- **Sí:** solo web, sin spec de Tino-API ni inventario `N-xx`: la API no cambia.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| Con Google, si el navegador ya tiene la sesión de Google abierta, revelar puede costar solo elegir la cuenta | `prompt: "select_account"` obliga al menos a un clic consciente. La contraseña da más garantía. Se documenta en `PanelRevelar`. Endurecerlo (reautenticación por correo) va en otro spec. |
| Alguien con la sesión puede llamar a la API directamente con el token y ver las cifras | Fuera de alcance: la API no cambia. Este spec protege la interfaz, no el token. Queda escrito en «Por qué existe». |
| El historial del navegador (bfcache) muestra una página revelada al volver atrás después de ocultar o vencer | Las páginas son dinámicas. `ControlCifras` llama a `router.refresh()` en el evento `pageshow` con `persisted`. |
| `signInWithPassword` al revelar reemite la sesión | Es la misma cuenta. Las cookies de sesión se renuevan sin efectos visibles. Si devuelve otro usuario (imposible con el correo de la sesión), no se escribe la cookie. |
| Al volver de Google se elige otra cuenta | La cookie se liga al `sub` de la sesión nueva, que es otro usuario con sus propios datos (RN-12). No hay fuga. |
| Un componente olvida un campo y muestra la cifra | Pruebas de `redactar*` que recorren el modelo redactado y fallan si queda un `bigint` en un campo del alcance. Criterio de aceptación con `curl` sobre el HTML. |
| Falta `CLAVE_REVELADO` en un entorno | Sin cookie no se lee la clave: todo queda oculto. Revelar falla con el error de variable requerida, y el criterio de `.env.example` lo recuerda. |

## Lo que **no** entra en este spec

- PIN, biometría o contraseña propia de Tino.
- Ocultar movimientos sueltos, bancos, tarjeta o deudas.
- Preferencia en el perfil o sincronizada entre dispositivos.
- Revelar una sola cifra o elegir la duración.
- Cambios en Tino-API.
- Cierre de sesión por inactividad.

Cada uno, si llega, va en su propio spec.
