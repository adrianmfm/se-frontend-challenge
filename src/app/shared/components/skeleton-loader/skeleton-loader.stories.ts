import type { Meta, StoryObj } from '@storybook/angular';
import { SkeletonLoaderComponent } from './skeleton-loader.component';

const meta: Meta<SkeletonLoaderComponent> = {
  title: 'Shared/SkeletonLoader',
  component: SkeletonLoaderComponent,
  tags: ['autodocs'],
  argTypes: {
    rowCount: {
      control: { type: 'number', min: 1, max: 20 },
      description: 'Número de filas de skeleton a mostrar',
    },
    showActions: {
      control: 'boolean',
      description: 'Muestra botones de acción al final de cada fila',
    },
  },
};

export default meta;
type Story = StoryObj<SkeletonLoaderComponent>;

export const Default: Story = {
  name: 'Default (5 filas con acciones)',
  args: { rowCount: 5, showActions: true },
};

export const SinAcciones: Story = {
  name: 'Sin acciones',
  args: { rowCount: 5, showActions: false },
};

export const PocoContenido: Story = {
  name: 'Pocas filas (3)',
  args: { rowCount: 3, showActions: true },
};

export const MuchoContenido: Story = {
  name: 'Muchas filas (10)',
  args: { rowCount: 10, showActions: true },
};
