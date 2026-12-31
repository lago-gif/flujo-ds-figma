# Lo que falta

Aquí se apunta lo que hace falta y no está en Figma, en los tokens ni en los contratos. Lo resuelve una persona.

| Fecha | Qué falta | Dónde se necesita | Decisión |
| --- | --- | --- | --- |
| 2026-12-31 | Variable para la duración del giro de carga. Está fija en `button.css`: 0,8 s, o 3 s si la persona pide menos movimiento | Button | Sin decidir |
| 2026-12-31 | El estado de carga no está dibujado en Figma. Solo está en el contrato y en el código | Button | Sin decidir |
| 2026-12-31 | Quién avisa al lector de pantalla de que la acción ha empezado o ha terminado. El botón solo marca que está ocupado | Pantallas que usen `loading` | Sin decidir |
| 2026-12-31 | Variable de color para el texto normal. Solo hay `color/text/brand` y `color/text/inverted`; el título y la frase van en negro sin variable | Pantallas/Reserva | Sin decidir |
| 2026-12-31 | Letra de títulos y de texto corrido: tamaños y grosor regular. Solo existe la del botón (16/20, semibold); el título va con ese tamaño y la frase, en regular sin variable | Pantallas/Reserva | Sin decidir |
| 2026-12-31 | Variables semánticas de espacio para pantallas (márgenes y separación entre bloques). Se usan las primitivas `space/100`, `space/300` y `space/600` | Pantallas/Reserva | Sin decidir |
| 2026-12-31 | Componente de enlace. «Ver ficha del coche» lleva a otra página y Button no se usa para eso; es un texto con `color/text/brand`, sin hover ni foco definidos | Pantallas/Reserva | Sin decidir |
| 2026-12-31 | Condiciones de la reserva (cuánto dura, si se paga algo). La frase no las dice | Pantallas/Reserva | Sin decidir |
