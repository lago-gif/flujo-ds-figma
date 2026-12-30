# flujo-ds-figma

Flujo de Figma a código: el diseño manda en Figma y el código lo sigue.

- Las reglas de trabajo están en [AGENTS.md](AGENTS.md).
- Lo que falta por decidir está en [GAPS.md](GAPS.md).

## Tokens

- `figma/variables.json`: lista de las variables que hay en Figma, tal como se leyeron.
- `figma/text-styles.json`: lista de los text styles que hay en Figma y las variables que usa cada uno.
- `tokens/tokens.json`: esas mismas variables en formato DTCG.
- `src/styles/tokens.css`: lo que usan los componentes. Lo genera `npm run tokens`; no se edita a mano.

Figma guarda números sin unidad. En `tokens.json`, las medidas llevan `px` y la opacidad va de 0 a 1 (50 en Figma es 0.5).

## Ver Storybook en un ordenador

Hace falta Node 22.

```sh
npm install
npm run storybook
```

Todavía no hay componentes, así que Storybook se abre vacío y avisa de que no encuentra historias.
