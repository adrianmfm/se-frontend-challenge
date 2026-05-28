import type { Meta, StoryObj } from '@storybook/angular';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ConfirmDialogComponent } from './confirm-dialog.component';

const meta: Meta<ConfirmDialogComponent> = {
  title: 'Users/ConfirmDialog',
  component: ConfirmDialogComponent,
  tags: ['autodocs'],
  decorators: [],
  parameters: {
    docs: {
      description: {
        component:
          'Diálogo de confirmación reutilizable para acciones destructivas o irreversibles. ' +
          'Se abre vía `MatDialog` pasando `ConfirmDialogData` como datos.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<ConfirmDialogComponent>;

/** Provider helper para inyectar MAT_DIALOG_DATA y un ref dummy */
function dialogProviders(data: object) {
  return [
    { provide: MAT_DIALOG_DATA, useValue: data },
    { provide: MatDialogRef, useValue: { close: () => {} } },
  ];
}

export const Eliminar: Story = {
  name: 'Eliminar usuario (peligro)',
  decorators: [
    (storyFn, context) => ({
      ...storyFn(context),
      moduleMetadata: {
        providers: dialogProviders({
          title: 'Eliminar usuario',
          message: '¿Estás seguro de que quieres eliminar permanentemente a Ana García? Esta acción no se puede deshacer.',
          confirmLabel: 'Eliminar',
          cancelLabel: 'Cancelar',
          danger: true,
        }),
      },
    }),
  ],
  render: () => ({}),
};

export const Desactivar: Story = {
  name: 'Desactivar usuario',
  decorators: [
    (storyFn, context) => ({
      ...storyFn(context),
      moduleMetadata: {
        providers: dialogProviders({
          title: 'Desactivar usuario',
          message: '¿Estás seguro de que quieres desactivar a Ana García?',
          confirmLabel: 'Desactivar',
          cancelLabel: 'Cancelar',
          danger: true,
        }),
      },
    }),
  ],
  render: () => ({}),
};

export const Activar: Story = {
  name: 'Activar usuario',
  decorators: [
    (storyFn, context) => ({
      ...storyFn(context),
      moduleMetadata: {
        providers: dialogProviders({
          title: 'Activar usuario',
          message: '¿Estás seguro de que quieres activar a Ana García?',
          confirmLabel: 'Activar',
          cancelLabel: 'Cancelar',
          danger: false,
        }),
      },
    }),
  ],
  render: () => ({}),
};

export const Confirmar: Story = {
  name: 'Confirmación genérica',
  decorators: [
    (storyFn, context) => ({
      ...storyFn(context),
      moduleMetadata: {
        providers: dialogProviders({
          title: 'Confirmar acción',
          message: '¿Deseas continuar con esta operación?',
          danger: false,
        }),
      },
    }),
  ],
  render: () => ({}),
};
