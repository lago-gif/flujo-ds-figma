# flujo-ds-figma

Flujo de Figma a código: el diseño manda en Figma y el código lo sigue.

- Las reglas de trabajo están en [AGENTS.md](AGENTS.md).
- Lo que falta por decidir está en [GAPS.md](GAPS.md).

## Tokens

- `figma/variables.json`: lista de las variables que hay en Figma, tal como se leyeron.
- `figma/components.json`: lista de los componentes que hay en Figma y sus propiedades.
- `figma/text-styles.json`: lista de los text styles que hay en Figma y las variables que usa cada uno.
- `tokens/tokens.json`: esas mismas variables en formato DTCG.
- `src/styles/tokens.css`: lo que usan los componentes. Lo genera `npm run tokens`; no se edita a mano.

Figma guarda números sin unidad. En `tokens.json`, las medidas llevan `px` y la opacidad va de 0 a 1 (50 en Figma es 0.5).

### Cómo se nombran

- **primitive** dice qué valor es. Color, espacio y tamaño van con números: en espacio y tamaño, 100 son 4 px. La letra va con nombres: `semibold`, `md`. En borde y opacidad, el nombre es el valor.
- **semantic** dice para qué sirve: `color/text/brand`, `space/action/padding-x`. El nombre indica el uso, no el color: `neutral` puede ser blanco.
- **component** dice qué parte usa cada componente: `button/text/primary`.
- `default` solo aparece donde hay, o va a haber, otros estados como `hover`.

## Componentes

- `contracts/button.json`: qué opciones tiene Button, qué variables usa y cómo se comporta. Cada punto dice si estaba en Figma, si se ha deducido o si lo aprobó una persona.
- `src/components/button.tsx`: el botón, hecho según su contrato.
- `src/components/button.stories.tsx`: los ejemplos de Button que se ven en Storybook.
- `src/components/icon-cart.tsx`: el icono IconCart de Figma.
- `src/screens/`: las pantallas hechas con esos componentes. En Storybook, en Pantallas.
- `src/styles/fonts.css`: la fuente Inter, incluida en el proyecto.

## Validación

`npm run check` falla si:

- `tokens.css` no está al día.
- Un componente o una pantalla usa un color a mano o una variable que no existe.
- Las propiedades no coinciden entre el contrato, el código y `figma/components.json`.
- Los valores de los tokens no coinciden con `figma/variables.json`.

No cuentan como diferencia: `state`, que solo existe en Figma; `showIconEnd`, que en código equivale a no poner `iconEnd`; y lo que el contrato marca como no sacado de Figma, como `loading`.

Una GitHub Action (`.github/workflows/validar-pr.yml`) ejecuta `check`, los tipos y el build de Storybook en cada PR.

El corrector no ve Figma en directo: compara con la lista guardada en `figma/`. Si alguien cambia algo en Figma, hay que volver a leerlo para que se entere.

## Ver Storybook en un ordenador

Hace falta Node 22.

```sh
npm install
npm run storybook
```

Con Storybook abierto, un agente puede consultar los componentes en `http://localhost:6006/mcp`.

## Storybook publicado

Al fusionar en `main`, una GitHub Action (`.github/workflows/publicar-storybook.yml`) lo publica en https://lago-gif.github.io/flujo-ds-figma/. Necesita, una sola vez: Settings > Pages > Source > GitHub Actions. La web publicada no incluye el MCP.
