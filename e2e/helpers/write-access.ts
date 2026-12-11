import { expect, type Page } from '@playwright/test';
const control = (page: Page) => page.getByRole('button', { name: 'Gestionar edición entre pestañas', exact: true });
export async function releaseEditor(page: Page) {
  await control(page).click();
  const dialog = page.getByRole('dialog', { name: 'Edición entre pestañas', exact: true });
  await dialog.getByRole('button', { name: 'Liberar edición', exact: true }).click();
  await expect(control(page)).toHaveAttribute('data-write-state', 'readonly');
  await dialog.getByRole('button', { name: 'Cerrar', exact: true }).click();
}
export async function acquireEditor(page: Page) {
  await expect(control(page)).not.toHaveAttribute('data-write-state', 'checking');
  if (await control(page).getAttribute('data-write-state') === 'editing') return;
  await control(page).click();
  const dialog = page.getByRole('dialog', { name: 'Edición entre pestañas', exact: true });
  await dialog.getByRole('button', { name: 'Solicitar edición', exact: true }).click();
  await expect(control(page)).toHaveAttribute('data-write-state', 'editing');
  await dialog.getByRole('button', { name: 'Cerrar', exact: true }).click();
}
export const expectEditor = (page: Page) => expect(control(page)).toHaveAttribute('data-write-state', 'editing');
