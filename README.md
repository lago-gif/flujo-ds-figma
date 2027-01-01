# flujo-ds-figma

Flujo de Figma a código: el diseño manda en Figma y el código lo sigue.

- Las reglas de trabajo están en [AGENTS.md](AGENTS.md).
- Lo que falta por decidir está en [GAPS.md](GAPS.md).
- Storybook publicado: https://lago-gif.github.io/flujo-ds-figma/

## Cómo se hace un cambio

1. Cambias algo en Figma.
2. Avisas a Claude. Este paso no es automático: GitHub no se entera de lo que pasa en Figma.

   > He cambiado el botón en Figma. Lee el archivo, actualiza la lista de `figma/`, dime qué diferencias hay con el código, llévalas al código y abre una PR.

3. Claude lo hace en una copia aparte y abre una PR, que es una propuesta de cambio. Lo publicado no se toca todavía.
4. GitHub comprueba la PR solo. No hay que pedírselo. Si sale en rojo, pide a Claude: «La PR está en rojo. Mira qué falla y corrígelo».
5. Si te parece bien, dices «fusiona». El cambio entra en `main`, la versión buena, y Storybook se vuelve a publicar solo.

Lo que Figma no dice, como el teclado o la carga, se pide directamente a Claude y se decide en el contrato.

## Qué comprueba GitHub

Lo hace al abrir **cada** PR, no solo la primera, y otra vez cada vez que se le añade un cambio. Sin PR no se comprueba.

| Comprobación | Qué pregunta |
| --- | --- |
| `check` | ¿Dicen lo mismo la lista de Figma, los tokens, el contrato y el código? ¿Hay algún color escrito a mano? |
| `typecheck` | ¿Hay alguna pieza mal usada en el código, como una variante que no existe? |
| `build-storybook` | ¿Se puede construir Storybook sin errores? |

Van en ese orden y se paran en el primer fallo. El rojo avisa, pero hoy no impide fusionar.

## La lista de Figma

GitHub no puede mirar el archivo de Figma. Por eso la carpeta `figma/` guarda una lista escrita de lo que hay allí, como un inventario:

- `figma/variables.json`: las variables y su valor.
- `figma/components.json`: los componentes y sus propiedades.
- `figma/text-styles.json`: los text styles y las variables que usa cada uno.

**¿Quién la hace?** Claude: lee Figma y la escribe. No se edita a mano.

**¿Quién la pide?** Quien haya cambiado algo en Figma. Si nadie lo pide, GitHub sigue comparando con la lista antigua y no avisa.

Si la lista cambia y el código no, la PR sale en rojo. Es lo que se busca: en este repositorio manda Figma y falta llevar el cambio al código.

## Tokens

- `tokens/tokens.json`: las variables de Figma en formato DTCG.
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

## Para quien programa

Hace falta Node 22.

| Comando | Qué hace |
| --- | --- |
| `npm install` | Instala las dependencias (una vez) |
| `npm run tokens` | Genera `src/styles/tokens.css` desde `tokens/tokens.json` |
| `npm run storybook` | Abre Storybook en http://localhost:6006 |
| `npm run build-storybook` | Genera Storybook como web, en `storybook-static/` |
| `npm run check` | Hace la comprobación `check` en el ordenador |
| `npm run typecheck` | Comprueba que el código no tiene errores de tipos |

`check` falla si:

- `tokens.css` no está al día.
- Un componente o una pantalla usa un color a mano o una variable que no existe.
- Un componente no tiene contrato. Los iconos no lo necesitan.
- Las propiedades no coinciden entre el contrato, el código y `figma/components.json`.
- Los valores de los tokens no coinciden con `figma/variables.json`.
- La letra de un componente no usa las mismas variables que sus text styles en `figma/text-styles.json`. El nombre los une: `button/label` es de Button. De un text style que no sea de un componente solo se mira que sus variables existan.

No cuentan como diferencia: `state`, que solo existe en Figma; `showIconEnd`, que en código equivale a no poner `iconEnd`; y lo que el contrato marca como no sacado de Figma, como `loading`.

Con Storybook abierto en el ordenador, Claude puede consultar los componentes en `http://localhost:6006/mcp` (MCP de Storybook). La web publicada no lo incluye.

Las comprobaciones de cada PR están en `.github/workflows/validar-pr.yml` y la publicación, en `.github/workflows/publicar-storybook.yml`. Publicar necesita, una sola vez: Settings > Pages > Source > GitHub Actions.
