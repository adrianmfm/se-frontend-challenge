import type { Meta, StoryObj } from '@storybook/angular';
import { EmptyStateComponent } from './empty-state.component';

const meta: Meta<EmptyStateComponent> = {
  title: 'Shared/EmptyState',
  component: EmptyStateComponent,
  tags: ['autodocs'],
  argTypes: {
    icon: {
      control: 'text',
      description: 'Nombre del icono de Material Icons',
    },
    title: {
      control: 'text',
      description: 'Título principal',
    },
    message: {
      control: 'text',
      description: 'Mensaje descriptivo opcional',
    },
    actionLabel: {
      control: 'text',
      description: 'Texto del botón de acción. Si está vacío, no se muestra el botón.',
    },
    action: { action: 'action clicked' },
  },
};

export default meta;
type Story = StoryObj<EmptyStateComponent>;

export const SinFiltros: Story = {
  name: 'Sin usuarios (lista vacía)',
  args: {
    icon: 'people_outline',
    title: 'No hay usuarios aún',
    message: 'Crea el primer usuario para comenzar.',
    actionLabel: 'Crear usuario',
  },
};

export const ConFiltros: Story = {
  name: 'Sin resultados (filtros activos)',
  args: {
    icon: 'search_off',
    title: 'No se encontraron usuarios',
    message: 'Intenta ajustar la búsqueda o los filtros.',
    actionLabel: 'Limpiar filtros',
  },
};

export const SinBoton: Story = {
  name: 'Sin botón de acción',
  args: {
    icon: 'inbox',
    title: 'Bandeja vacía',
    message: 'No tienes elementos pendientes.',
    actionLabel: '',
  },
};

export const SoloTitulo: Story = {
  name: 'Solo título',
  args: {
    icon: 'info_outline',
    title: 'Nada que mostrar',
    message: '',
    actionLabel: '',
  },
};
