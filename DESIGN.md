---
name: Tino
description: Finanzas personales como un libro de cuentas — papel y tinta, cifras en columnas.
colors:
  fondo: "#FAF8F3"
  superficie: "#FFFFFF"
  hundido: "#F2EEE5"
  texto: "#1A1A17"
  secundario: "#6B6760"
  terciario: "#9A958B"
  linea: "#E4DFD4"
  raya: "#1A1A17"
  marca: "#A8762C"
  marca-texto: "#8A5F1F"
  entrada: "#2F7D5A"
  entrada-texto: "#2F7D5A"
  salida: "#B0452E"
  salida-texto: "#B0452E"
  fondo-oscuro: "#12141A"
  superficie-oscuro: "#181B22"
  hundido-oscuro: "#1F232C"
  texto-oscuro: "#E8E4DC"
  secundario-oscuro: "#8B8A84"
  terciario-oscuro: "#5E5F63"
  linea-oscuro: "#272B34"
  raya-oscuro: "#8B8A84"
  marca-texto-oscuro: "#BC8A3E"
  entrada-texto-oscuro: "#4E9E78"
  salida-texto-oscuro: "#D0664B"
typography:
  cifra-xl:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "56px"
    lineHeight: "60px"
    fontWeight: 500
    letterSpacing: "-0.03em"
    fontFeature: "tnum"
  cifra-campo:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "44px"
    lineHeight: "52px"
    fontWeight: 500
    letterSpacing: "-0.02em"
    fontFeature: "tnum"
  cifra-l:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "32px"
    lineHeight: "36px"
    fontWeight: 500
    letterSpacing: "-0.02em"
    fontFeature: "tnum"
  cifra-m:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "20px"
    lineHeight: "28px"
    fontWeight: 500
    fontFeature: "tnum"
  cifra-s:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "15px"
    lineHeight: "22px"
    fontWeight: 500
    fontFeature: "tnum"
  cifra-xs:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "13px"
    lineHeight: "18px"
    fontWeight: 400
    fontFeature: "tnum"
  titulo-1:
    fontFamily: "Familjen Grotesk, system-ui, sans-serif"
    fontSize: "28px"
    lineHeight: "34px"
    fontWeight: 600
    letterSpacing: "-0.01em"
  titulo-2:
    fontFamily: "Familjen Grotesk, system-ui, sans-serif"
    fontSize: "20px"
    lineHeight: "26px"
    fontWeight: 600
  cuerpo:
    fontFamily: "Familjen Grotesk, system-ui, sans-serif"
    fontSize: "15px"
    lineHeight: "22px"
    fontWeight: 400
  etiqueta:
    fontFamily: "Familjen Grotesk, system-ui, sans-serif"
    fontSize: "14px"
    lineHeight: "20px"
    fontWeight: 500
  rotulo:
    fontFamily: "Familjen Grotesk, system-ui, sans-serif"
    fontSize: "12px"
    lineHeight: "16px"
    fontWeight: 600
    letterSpacing: "0.08em"
rounded:
  fila: "0px"
  muestra: "2px"
  campo: "4px"
  hoja: "6px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "6": "24px"
  "8": "32px"
  "12": "48px"
  "16": "64px"
components:
  boton-primario:
    backgroundColor: "{colors.texto}"
    textColor: "{colors.fondo}"
    typography: "{typography.cuerpo}"
    rounded: "{rounded.campo}"
    padding: "0 24px"
    height: "48px"
  boton-primario-deshabilitado:
    backgroundColor: "{colors.hundido}"
    textColor: "{colors.terciario}"
  boton-secundario:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.texto}"
    typography: "{typography.cuerpo}"
    rounded: "{rounded.campo}"
    padding: "0 24px"
    height: "48px"
  boton-texto:
    textColor: "{colors.marca-texto}"
    typography: "{typography.cuerpo}"
    padding: "0 4px"
    height: "48px"
  chip-categoria:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.texto}"
    typography: "{typography.cuerpo}"
    rounded: "{rounded.campo}"
    padding: "0 12px"
    height: "44px"
  chip-categoria-sin-clasificar:
    textColor: "{colors.secundario}"
    rounded: "{rounded.campo}"
  campo-monto:
    textColor: "{colors.texto}"
    typography: "{typography.cifra-campo}"
    rounded: "{rounded.fila}"
    padding: "8px 0 12px"
  tarjeta-activo:
    backgroundColor: "{colors.superficie}"
    rounded: "{rounded.hoja}"
    padding: "16px"
  tarjeta-pasivo:
    backgroundColor: "{colors.fondo}"
    rounded: "{rounded.hoja}"
    padding: "16px"
  fila-movimiento:
    rounded: "{rounded.fila}"
    padding: "12px 0"
  panel-lateral:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.texto}"
    width: "400px"
  panel-lateral-amplio:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.texto}"
    width: "480px"
  selector-tipo-activo:
    backgroundColor: "{colors.texto}"
    textColor: "{colors.fondo}"
    rounded: "{rounded.campo}"
    height: "40px"
  ficha-cuenta:
    backgroundColor: "{colors.superficie}"
    rounded: "{rounded.campo}"
    padding: "8px 12px"
    height: "48px"
  aviso-registro:
    backgroundColor: "{colors.fondo}"
    rounded: "{rounded.campo}"
    height: "44px"
  teclado-numerico:
    backgroundColor: "{colors.fondo}"
    textColor: "{colors.texto}"
    typography: "{typography.cifra-m}"
    rounded: "{rounded.fila}"
    height: "56px"
  menu-entrada-activa:
    backgroundColor: "{colors.hundido}"
    textColor: "{colors.texto}"
    rounded: "{rounded.campo}"
    height: "40px"
---

# Design System: Tino

<!-- impeccable:design-map -->
Name: Tino
Colors: primary: marca #A8762C; secondary: entrada #2F7D5A; tertiary: salida #B0452E; neutral: fondo #FAF8F3; primary: marca-texto #8A5F1F; primary: marca-texto-oscuro #BC8A3E (+19 more in the sidecar)
Fonts: IBM Plex Mono (cifra-xl, cifra-campo, cifra-l, cifra-m, cifra-s, cifra-xs); Familjen Grotesk (titulo-1, titulo-2, cuerpo, etiqueta, rotulo)
Spacing: 1 4px, 2 8px, 3 12px, 4 16px, 6 24px, 8 32px, 12 48px, 16 64px
Radius: fila 0px, muestra 2px, campo 4px, hoja 6px
North Star: "El libro de cuentas"
Rules:
- The Ink-Only Accent Rule. Los acentos son texto, iconos, cifras o gráficas finas (barras de cupo de 4 px, el cursor de 2 px).
- The Patrimony Sign Rule. En la lista general, toda cifra se lee desde el patrimonio del usuario: salida con `−` (U+2212) en terracota, entrada con `+` en verde, transferencia en tinta y sin signo.
- The Small-Text Variant Rule. Por debajo de 24 px, un acento siempre usa su variante `-texto`.
- The Mono-Money Rule. Todo importe monetario va en IBM Plex Mono con dígitos tabulares, sin excepción, también dentro de un botón («Registrar gasto 18.500»).
- The Weight-Step Rule. El monto siempre va un escalón de peso por encima de su etiqueta.
- The Colombian-Format Rule. Punto de miles y coma decimal.
- The No-Shadow Rule. Sin sombras en ningún componente, en ningún estado.
- (+2 more)
Elevation:
- División (1 px, linea): entre filas de una lista.
- (+4 more)
Don't:
- Don't usar sombras, resplandores ni elevación en ningún estado.
- Don't usar un acento (latón, verde, terracota) como fondo de un bloque, botón o fila.
- Don't usar radios mayores de 6 px ni píldoras.
- Don't escribir un negativo con guion `-`; siempre `−` (U+2212).
- Don't poner iconos en las filas de movimientos.
- Don't dejar que una etiqueta pese más que su monto.
- Don't introducir colores, tamaños, radios ni espaciados fuera de lo listado.
- Don't construir un componente del catálogo que no figure en «Components» antes de que su pantalla tenga spec.
Map: src/domain/cuenta/naturaleza.ts
Map: src/domain/movimiento/vista-previa.ts
Map: src/domain/dinero/formato.ts
Map: referencias/
Map: src/components/boton.tsx
Map: referencias/export-movimientos/Movimientos.dc.html
Map: src/domain/movimiento/filtros.ts
Map: src/domain/resumen/grafica.ts
Map: src/components/privacidad/
Full: .impeccable/design-full.md (read a section when you need its detail)
