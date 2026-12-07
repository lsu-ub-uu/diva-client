import { CreateFromDoiDialog } from '@/components/CreateRecordMenu/CreateFromDoiDialog';
import type { DoiValidationResult } from '@/routes/resourceRoutes/validateDoiRoute';
import { createRoutesStub, redirect, useLocation } from 'react-router';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

const renderDialog = async (
  result: Exclude<DoiValidationResult['status'], 'success'>,
) => {
  const RoutesStub = createRoutesStub([
    { path: '/', Component: CreateFromDoiDialog },
    {
      path: '/validateDoi',
      loader: () => ({
        status: result,
        duplicateId: 'record-123',
        message: 'Technical details',
      }),
    },
  ]);
  const screen = await render(<RoutesStub />);
  const dialog = document.querySelector<HTMLDialogElement>(
    '#create-from-doi-dialog',
  );
  if (!dialog) throw new Error('DOI dialog not found');
  dialog.showModal();
  await screen.getByRole('textbox', { name: 'DOI' }).fill('10.1234/example');
  await screen.getByRole('button', { name: 'Submit' }).click();
  return screen;
};

describe('CreateFromDoiDialog', () => {
  it('links to an existing record for a duplicate DOI', async () => {
    const screen = await renderDialog('duplicate');

    await expect
      .element(screen.getByText('divaClient_doiDuplicateText'))
      .toBeVisible();
    await expect
      .element(screen.getByRole('link', { name: /record-123/ }))
      .toHaveAttribute('href', '/diva-output/record-123');
    await expect
      .element(screen.getByRole('textbox', { name: 'DOI' }))
      .toHaveAttribute('aria-invalid', 'true');
  });

  it.each([
    ['not_found', 'divaClient_doiNotFoundText'],
    ['rate_limited', 'divaClient_doiRateLimitedText'],
    ['failed', 'divaClient_doiValidationFailedText'],
  ] as const)('shows a message for %s', async (status, message) => {
    const screen = await renderDialog(status);

    await expect.element(screen.getByText(message)).toBeVisible();
    await expect
      .element(screen.getByText('Technical details'))
      .not.toBeInTheDocument();
  });

  it('clears the previous result when the DOI changes', async () => {
    const screen = await renderDialog('not_found');
    await expect
      .element(screen.getByText('divaClient_doiNotFoundText'))
      .toBeVisible();

    await screen.getByRole('textbox', { name: 'DOI' }).fill('10.1234/another');
    await expect
      .element(screen.getByText('divaClient_doiNotFoundText'))
      .not.toBeInTheDocument();
    await expect
      .element(screen.getByRole('textbox', { name: 'DOI' }))
      .not.toHaveAttribute('aria-invalid', 'true');
  });

  it('navigates when validation redirects to creation', async () => {
    const RoutesStub = createRoutesStub([
      { path: '/', Component: CreateFromDoiDialog },
      {
        path: '/validateDoi',
        loader: () =>
          redirect('/diva-output/create?doiToCopyFrom=10.1234%2Fexample'),
      },
      {
        path: '/diva-output/create',
        Component: () => (
          <p>
            {new URLSearchParams(useLocation().search).get('doiToCopyFrom')}
          </p>
        ),
      },
    ]);
    const screen = await render(<RoutesStub />);
    const dialog = document.querySelector<HTMLDialogElement>(
      '#create-from-doi-dialog',
    );
    if (!dialog) throw new Error('DOI dialog not found');
    dialog.showModal();
    await screen.getByRole('textbox', { name: 'DOI' }).fill('10.1234/example');
    await screen.getByRole('button', { name: 'Submit' }).click();
    await expect.element(screen.getByText('10.1234/example')).toBeVisible();
  });
});
