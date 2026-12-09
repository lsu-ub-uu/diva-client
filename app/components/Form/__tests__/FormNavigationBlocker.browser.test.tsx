/*
 * Copyright 2023 Uppsala University Library
 *
 * This file is part of DiVA Client.
 *
 *     DiVA Client is free software: you can redistribute it and/or modify
 *     it under the terms of the GNU General Public License as published by
 *     the Free Software Foundation, either version 3 of the License, or
 *     (at your option) any later version.
 *
 *     DiVA Client is distributed in the hope that it will be useful,
 *     but WITHOUT ANY WARRANTY; without even the implied warranty of
 *     MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 *     GNU General Public License for more details.
 *
 *     You should have received a copy of the GNU General Public License
 *     along with DiVA Client.  If not, see <http://www.gnu.org/licenses/>.
 */

import { FormNavigationBlocker } from '@/components/Form/FormNavigationBlocker';
import { useForm, type FieldValues } from 'react-hook-form';
import {
  createMemoryRouter,
  Link,
  RouterProvider,
  useLocation,
} from 'react-router';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

const FormPage = () => {
  const { control, register } = useForm<FieldValues>({
    defaultValues: { title: 'Original title' },
  });
  const location = useLocation();

  return (
    <>
      <label>
        Title
        <input {...register('title')} />
      </label>
      <FormNavigationBlocker control={control} />
      <Link to='/other'>Leave form</Link>
      <Link to='/form?doiToCopyFrom=10.1234%2Fexample'>Create from DOI</Link>
      <output aria-label='Current query'>{location.search}</output>
    </>
  );
};

const renderForm = () =>
  render(
    <RouterProvider
      router={createMemoryRouter(
        [
          { path: '/form', Component: FormPage },
          { path: '/other', element: <h1>Other page</h1> },
        ],
        { initialEntries: ['/form'] },
      )}
    />,
  );

describe('FormNavigationBlocker', () => {
  it('allows navigation when the form is pristine', async () => {
    const screen = await renderForm();
    await screen.getByRole('link', { name: 'Leave form' }).click();

    await expect
      .element(screen.getByRole('heading', { name: 'Other page' }))
      .toBeVisible();
  });

  it('blocks after editing and allows cancelling or confirming navigation', async () => {
    const screen = await renderForm();
    const input = screen.getByRole('textbox', { name: 'Title' });
    const dialog = screen.getByRole('dialog', { includeHidden: true });
    await input.fill('Changed title');
    await screen.getByRole('link', { name: 'Leave form' }).click();

    await expect.element(dialog).toBeVisible();
    await expect
      .element(
        dialog.getByRole('heading', {
          name: 'divaClient_unsavedChangesConfirmHeadingText',
        }),
      )
      .toBeVisible();
    await expect
      .element(screen.getByRole('heading', { name: 'Other page' }))
      .not.toBeInTheDocument();

    await dialog
      .getByRole('button', {
        name: 'divaClient_unsavedChangesCancelButtonText',
      })
      .click();
    await expect.element(dialog).not.toBeVisible();
    await expect.element(input).toHaveValue('Changed title');

    await screen.getByRole('link', { name: 'Leave form' }).click();
    await expect.element(dialog).toBeVisible();
    await dialog
      .getByRole('button', {
        name: 'divaClient_unsavedChangesConfirmButtonText',
      })
      .click();
    await expect
      .element(screen.getByRole('heading', { name: 'Other page' }))
      .toBeVisible();
  });

  it('blocks query-only navigation when the form is dirty', async () => {
    const screen = await renderForm();
    const query = screen.getByRole('status', { name: 'Current query' });
    await screen.getByRole('textbox', { name: 'Title' }).fill('Changed title');
    await screen.getByRole('link', { name: 'Create from DOI' }).click();

    await expect.element(screen.getByRole('dialog')).toBeVisible();
    await expect.element(query).toBeEmptyDOMElement();
    await screen
      .getByRole('button', {
        name: 'divaClient_unsavedChangesConfirmButtonText',
      })
      .click();
    await expect
      .element(query)
      .toHaveTextContent('?doiToCopyFrom=10.1234%2Fexample');
  });

  it('allows navigation after restoring the original value', async () => {
    const screen = await renderForm();
    const input = screen.getByRole('textbox', { name: 'Title' });
    await input.fill('Changed title');
    await screen.getByRole('link', { name: 'Leave form' }).click();
    await expect.element(screen.getByRole('dialog')).toBeVisible();
    await screen
      .getByRole('button', {
        name: 'divaClient_unsavedChangesCancelButtonText',
      })
      .click();

    await input.fill('Original title');
    await screen.getByRole('link', { name: 'Leave form' }).click();
    await expect
      .element(screen.getByRole('heading', { name: 'Other page' }))
      .toBeVisible();
  });

  it('prevents unload only while dirty and removes the listener on unmount', async () => {
    const screen = await renderForm();
    const input = screen.getByRole('textbox', { name: 'Title' });
    const isUnloadPrevented = () => {
      const event = new Event('beforeunload', { cancelable: true });
      window.dispatchEvent(event);
      return event.defaultPrevented;
    };

    expect(isUnloadPrevented()).toBe(false);
    await input.fill('Changed title');
    await expect.poll(isUnloadPrevented).toBe(true);
    await input.fill('Original title');
    await expect.poll(isUnloadPrevented).toBe(false);

    await input.fill('Changed again');
    await expect.poll(isUnloadPrevented).toBe(true);
    await screen.unmount();
    expect(isUnloadPrevented()).toBe(false);
  });
});
