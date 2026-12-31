import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Reserva } from './reserva';

const meta = {
  title: 'Pantallas/Reserva',
  component: Reserva,
  parameters: { layout: 'fullscreen' },
  globals: { viewport: { value: 'mobile1' } },
  args: { fichaHref: '#ficha', onReservar: fn() },
} satisfies Meta<typeof Reserva>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Reservar es la acción principal (Button). Ver la ficha lleva a otra página, así que es un enlace. */
export const Movil: Story = {
  name: 'Móvil',
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Reservar coche' }));
    await expect(args.onReservar).toHaveBeenCalledOnce();
    await expect(canvas.getByRole('link', { name: 'Ver ficha del coche' })).toHaveAttribute('href', args.fichaHref);
  },
};
