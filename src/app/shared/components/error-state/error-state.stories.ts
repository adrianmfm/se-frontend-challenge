import type { Meta, StoryObj } from '@storybook/angular';
import { ErrorStateComponent } from './error-state.component';

const meta: Meta<ErrorStateComponent> = {
  title: 'Shared/ErrorState',
  component: ErrorStateComponent,
  tags: ['autodocs'],
  argTypes: {
    message: {
      control: 'text',
      description: 'Mensaje de error descriptivo para el usuario',
    },
    retry: { action: 'retry clicked' },
  },
};

export default meta;
type Story = StoryObj<ErrorStateComponent>;

export const Default: Story = {
  name: 'Error genérico',
  args: {
    message: 'Ocurrió un error inesperado. Por favor, inténtalo de nuevo.',
  },
};

export const ErrorDeRed: Story = {
  name: 'Error de red',
  args: {
    message: 'Error de red. Verifica tu conexión a internet.',
  },
};

export const ErrorDelServidor: Story = {
  name: 'Error del servidor (5xx)',
  args: {
    message: 'Error del servidor. Inténtalo de nuevo más tarde.',
  },
};

export const UsuarioNoEncontrado: Story = {
  name: 'Recurso no encontrado',
  args: {
    message: 'El usuario que buscas no existe o fue eliminado.',
  },
};
