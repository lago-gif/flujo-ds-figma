import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './button';
import { IconCart } from './icon-cart';

const meta = {
  title: 'Componentes/Button',
  component: Button,
  tags: ['autodocs'],
  argTypes: {
    // En los controles se elige el icono por su nombre, como en Figma.
    iconEnd: {
      control: 'select',
      options: ['Sin icono', 'IconCart'],
      mapping: { 'Sin icono': undefined, IconCart: <IconCart /> },
    },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

/** La acción principal de la pantalla. Una sola por grupo de acciones. */
export const Primary: Story = {
  args: { variant: 'primary', children: 'Reservar coche', iconEnd: <IconCart /> },
};

/** Una alternativa a la acción principal, con menos peso. */
export const Secondary: Story = {
  args: { variant: 'secondary', children: 'Pedir financiación' },
};

/** Una acción de poco peso, sin fondo ni borde. */
export const Ghost: Story = {
  args: { variant: 'ghost', children: 'Quitar filtros' },
};

/** La compra todavía no se puede confirmar: el botón no responde y Tab lo salta. */
export const Disabled: Story = {
  args: { variant: 'primary', disabled: true, children: 'Confirmar compra', iconEnd: <IconCart /> },
};
