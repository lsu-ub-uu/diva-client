/*
 * Copyright 2025 Uppsala University Library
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

import { CreateFromDoiDialog } from '@/components/CreateFromDoiDialog/CreateFromDoiDialog';
import { FormNavigationBlocker } from '@/components/Form/FormNavigationBlocker';
import type { BFFMetadataTextVariable } from '@/cora/bffTypes.server';
import { useForm, type FieldValues } from 'react-hook-form';
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

const doiInputMetadata: BFFMetadataTextVariable = {
  id: 'doi',
  nameInData: 'doi',
  type: 'textVariable',
  textId: 'DOI',
  defTextId: 'DOI description',
  regEx: '10\\.[0-9]{4}/.+',
};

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
      <output aria-label='Current query'>{location.search}</output>
      <FormNavigationBlocker control={control} />
      <button
        type='button'
        onClick={() => {
          const dialog = document.getElementById('create-from-doi-dialog');
          if (dialog instanceof HTMLDialogElement) {
            dialog.showModal();
          }
        }}
      >
        Create from DOI
      </button>
      <CreateFromDoiDialog
        doiInputMetadata={doiInputMetadata}
        validationTypeId='someValidationType'
      />
    </>
  );
};

const renderDialog = async (status = 'success') => {
  const router = createMemoryRouter(
    [
      { path: '/diva-output/create', Component: FormPage },
      {
        path: '/validateDoi',
        loader: () => {
          if (status === 'unexpected_request') {
            throw new Error('Invalid client input must not reach the loader');
          }
          return {
            status,
            duplicateId: status === 'duplicate' ? 'record-123' : undefined,
            message: 'Technical details',
            destination:
              status === 'success'
                ? '/diva-output/create?doiToCopyFrom=10.1234%2Fexample&validationType=someValidationType'
                : undefined,
          };
        },
      },
    ],
    {
      basename: '/divaclient',
      initialEntries: [
        '/divaclient/diva-output/create?validationType=someValidationType',
      ],
    },
  );

  const screen = await render(<RouterProvider router={router} />);
  return { screen, router };
};

const submitDoi = async (
  screen: Awaited<ReturnType<typeof renderDialog>>['screen'],
) => {
  await screen
    .getByRole('button', { name: 'Create from DOI', exact: true })
    .click();
  await screen.getByRole('textbox', { name: 'DOI' }).fill('10.1234/example');
  await screen.getByRole('button', { name: 'divaClient_fetchText' }).click();
};

describe('CreateFromDoiDialog', () => {
  it('shows DOI information, input and actions when opened', async () => {
    const { screen } = await renderDialog();
    await screen
      .getByRole('button', { name: 'Create from DOI', exact: true })
      .click();

    await expect.element(screen.getByRole('dialog')).toBeVisible();
    await expect
      .element(
        screen.getByRole('heading', {
          name: 'divaClient_createFromDoiDialogTitleText',
        }),
      )
      .toBeVisible();
    await expect
      .element(screen.getByText('divaClient_createFromDoiDialogInfoText'))
      .toBeVisible();
    await expect
      .element(screen.getByRole('textbox', { name: 'DOI' }))
      .toBeVisible();
    await expect
      .element(screen.getByRole('button', { name: 'divaClient_cancelText' }))
      .toBeVisible();
    await expect
      .element(screen.getByRole('button', { name: 'divaClient_fetchText' }))
      .toBeVisible();
  });

  it.each([
    ['', 'divaClient_fieldRequiredText'],
    ['invalid-doi', 'divaClient_fieldInvalidFormatText'],
  ])(
    'rejects invalid client input %s without fetching',
    async (doi, message) => {
      const { screen } = await renderDialog('unexpected_request');
      await screen
        .getByRole('button', { name: 'Create from DOI', exact: true })
        .click();
      const input = screen.getByRole('textbox', { name: 'DOI' });
      await input.fill(doi);
      await screen
        .getByRole('button', { name: 'divaClient_fetchText' })
        .click();

      await expect.element(input).toHaveAttribute('aria-invalid', 'true');
      await expect.element(screen.getByText(message)).toBeVisible();
    },
  );

  it('navigates on success and preserves the basename and validation type', async () => {
    const { screen, router } = await renderDialog();
    await submitDoi(screen);

    await expect
      .element(screen.getByRole('status', { name: 'Current query' }))
      .toHaveTextContent('doiToCopyFrom=10.1234%2Fexample');
    expect(router.state.location.pathname).toBe(
      '/divaclient/diva-output/create',
    );
    expect(
      new URLSearchParams(router.state.location.search).get('validationType'),
    ).toBe('someValidationType');
  });

  it('blocks a same-path DOI navigation when dirty and allows cancelling or confirming', async () => {
    const { screen, router } = await renderDialog();
    await screen.getByRole('textbox', { name: 'Title' }).fill('Changed title');
    await submitDoi(screen);

    await expect
      .element(
        screen.getByRole('heading', {
          name: 'divaClient_unsavedChangesConfirmHeadingText',
        }),
      )
      .toBeVisible();
    expect(router.state.location.search).not.toContain('doiToCopyFrom');
    await screen
      .getByRole('button', {
        name: 'divaClient_unsavedChangesCancelButtonText',
      })
      .click();
    await expect
      .element(screen.getByRole('textbox', { name: 'Title' }))
      .toHaveValue('Changed title');
    expect(router.state.location.search).not.toContain('doiToCopyFrom');

    await submitDoi(screen);
    await expect
      .element(
        screen.getByRole('heading', {
          name: 'divaClient_unsavedChangesConfirmHeadingText',
        }),
      )
      .toBeVisible();
    await screen
      .getByRole('button', {
        name: 'divaClient_unsavedChangesConfirmButtonText',
      })
      .click();
    await expect
      .element(screen.getByRole('status', { name: 'Current query' }))
      .toHaveTextContent('doiToCopyFrom=10.1234%2Fexample');
  });

  it.each([
    ['not_found', 'divaClient_doiNotFoundText'],
    ['duplicate', 'divaClient_doiDuplicateText'],
    ['failed', 'divaClient_doiValidationFailedText'],
    ['rate_limited', 'divaClient_doiRateLimitedText'],
  ])(
    'keeps %s errors in the dialog without navigating or blocking',
    async (status, message) => {
      const { screen, router } = await renderDialog(status);
      await screen
        .getByRole('textbox', { name: 'Title' })
        .fill('Changed title');
      await submitDoi(screen);

      await expect.element(screen.getByText(message)).toBeVisible();
      await expect
        .element(screen.getByRole('textbox', { name: 'DOI' }))
        .toBeVisible();
      await expect
        .element(screen.getByText('Technical details'))
        .not.toBeInTheDocument();
      if (status === 'duplicate' || status === 'not_found') {
        await expect
          .element(screen.getByRole('textbox', { name: 'DOI' }))
          .toHaveAttribute('aria-invalid', 'true');
      } else {
        await expect
          .element(screen.getByRole('alert'))
          .toHaveTextContent(message);
        await expect
          .element(screen.getByRole('textbox', { name: 'DOI' }))
          .not.toHaveAttribute('aria-invalid', 'true');
      }
      if (status === 'duplicate') {
        await expect
          .element(screen.getByRole('link', { name: /record-123/ }))
          .toHaveAttribute('href', '/divaclient/diva-output/record-123');
      }
      await expect
        .element(
          screen.getByRole('heading', {
            name: 'divaClient_unsavedChangesConfirmHeadingText',
          }),
        )
        .not.toBeInTheDocument();
      expect(router.state.location.search).not.toContain('doiToCopyFrom');
    },
  );
});
