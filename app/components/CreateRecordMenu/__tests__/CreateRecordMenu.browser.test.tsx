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
 */

import { CreateRecordMenu } from '@/components/CreateRecordMenu/CreateRecordMenu';
import { render } from 'vitest-browser-react';
import { createRoutesStub, redirect, useLocation } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import type { BFFMetadataTextVariable } from '@/cora/bffTypes.server';

const renderDoiMenu = async (
  loader: () => { status: string; duplicateId?: string; message?: string },
) => {
  const RoutesStub = createRoutesStub([
    {
      path: '/',
      Component: () => (
        <CreateRecordMenu
          recordType='diva-output'
          validationTypes={[{ value: 'someValue', label: 'someLabel' }]}
          recordTypeTextId='id'
          doiInputMetadata={{
            id: 'doi',
            nameInData: 'doi',
            type: 'textVariable',
            textId: 'DOI',
            defTextId: 'DOI description',
            regEx: '10\\.[0-9]{4}/.+',
          }}
        />
      ),
    },
    { path: '/validateDoi', loader },
  ]);
  const screen = await render(<RoutesStub />);
  await screen
    .getByRole('button', { name: 'divaClient_createFromDoiText' })
    .click();
  return screen;
};

describe('CreateRecordMenu', () => {
  it('renders a link when one validation type', async () => {
    const RoutesStub = createRoutesStub([
      {
        path: '/',
        Component: () => (
          <CreateRecordMenu
            validationTypes={[{ value: 'someValue', label: 'someLabel' }]}
            recordTypeTextId={'id'}
            doiInputMetadata={{ regEx: '.+' } as BFFMetadataTextVariable}
          />
        ),
      },
    ]);

    const screen = await render(<RoutesStub />);

    const link = screen.getByRole('link', {
      name: 'divaClient_createText',
    });

    await expect
      .element(link)
      .toHaveAttribute('href', `/create?validationType=someValue`);
  });

  it('renders a dropdown when two validation type', async () => {
    const RoutesStub = createRoutesStub([
      {
        path: '/',
        Component: () => (
          <CreateRecordMenu
            validationTypes={[
              { value: 'someValue', label: 'someLabel' },
              { value: 'someOtherValue', label: 'someOtherLabel' },
            ]}
            recordTypeTextId={'id'}
            doiInputMetadata={{ regEx: '.+' } as BFFMetadataTextVariable}
          />
        ),
      },
    ]);

    const screen = await render(<RoutesStub />);

    const button = screen.getByRole('button', {
      name: 'divaClient_createText',
    });
    await button.click();

    const someLabelItem = screen.getByRole('menuitem', { name: 'someLabel' });
    await expect
      .element(someLabelItem.getByRole('link'))
      .toHaveAttribute('href', `/create?validationType=someValue`);

    const someOtherLabelItem = screen.getByRole('menuitem', {
      name: 'someOtherLabel',
    });
    await expect
      .element(someOtherLabelItem.getByRole('link'))
      .toHaveAttribute('href', `/create?validationType=someOtherValue`);
  });

  it('renders nothing when no validation type', async () => {
    const RoutesStub = createRoutesStub([
      {
        path: '/',
        Component: () => (
          <CreateRecordMenu
            validationTypes={null}
            recordTypeTextId={'id'}
            doiInputMetadata={{ regEx: '.+' } as BFFMetadataTextVariable}
          />
        ),
      },
    ]);

    const screen = await render(<RoutesStub />);
    await expect
      .element(screen.getByText('divaClient_createText'))
      .not.toBeInTheDocument();
  });

  it('opens a DOI popup from the DOI button', async () => {
    const RoutesStub = createRoutesStub([
      {
        path: '/',
        Component: () => (
          <CreateRecordMenu
            recordType='diva-output'
            validationTypes={[{ value: 'someValue', label: 'someLabel' }]}
            recordTypeTextId={'id'}
            doiInputMetadata={
              { regEx: '.+  ', textId: 'DOI' } as BFFMetadataTextVariable
            }
          />
        ),
      },
    ]);

    const screen = await render(<RoutesStub />);

    await screen
      .getByRole('button', { name: 'divaClient_createFromDoiText' })
      .click();

    await expect.element(screen.getByRole('dialog')).toBeInTheDocument();
    await expect
      .element(
        screen.getByRole('heading', {
          name: 'divaClient_createFromDoiDialogTitleText',
        }),
      )
      .toBeInTheDocument();

    await expect
      .element(screen.getByText('divaClient_createFromDoiDialogInfoText'))
      .toBeInTheDocument();
    await expect
      .element(screen.getByRole('textbox', { name: 'DOI' }))
      .toBeInTheDocument();
    await expect
      .element(screen.getByRole('button', { name: 'divaClient_cancelText' }))
      .toBeInTheDocument();
  });

  it('marks the DOI input invalid when DOI not found', async () => {
    const RoutesStub = createRoutesStub([
      {
        path: '/',
        Component: () => (
          <CreateRecordMenu
            recordType='diva-output'
            validationTypes={[{ value: 'someValue', label: 'someLabel' }]}
            recordTypeTextId={'id'}
            doiInputMetadata={
              { regEx: '.+', textId: 'DOI' } as BFFMetadataTextVariable
            }
          />
        ),
      },
      {
        path: '/validateDoi',
        loader: () => ({ status: 'not_found' }),
        Component: () => null,
      },
    ]);

    const screen = await render(<RoutesStub />);

    await screen
      .getByRole('button', { name: 'divaClient_createFromDoiText' })
      .click();
    await screen.getByRole('textbox', { name: 'DOI' }).fill('10.1234/example');
    await screen.getByRole('button', { name: 'divaClient_fetchText' }).click();

    await expect
      .element(screen.getByRole('textbox', { name: 'DOI' }))
      .toHaveAttribute('aria-invalid', 'true');
    await expect
      .element(screen.getByText('divaClient_doiNotFoundText'))
      .toBeVisible();
  });

  it('marks the DOI input invalid and renders a link to the record when DOI is duplicate', async () => {
    const screen = await renderDoiMenu(() => ({
      status: 'duplicate',
      duplicateId: 'record-123',
    }));
    await screen.getByRole('textbox', { name: 'DOI' }).fill('10.1234/example');
    await screen.getByRole('button', { name: 'divaClient_fetchText' }).click();

    await expect
      .element(screen.getByRole('textbox', { name: 'DOI' }))
      .toHaveAttribute('aria-invalid', 'true');
    await expect
      .element(screen.getByText('divaClient_doiDuplicateText'))
      .toBeVisible();
    await expect
      .element(screen.getByRole('link', { name: /record-123/ }))
      .toHaveAttribute('href', '/diva-output/record-123');
  });

  it('marks DOI input invalid when DOI not filled', async () => {
    const loader = vi.fn(() => ({ status: 'not_found' }));
    const screen = await renderDoiMenu(loader);
    await screen.getByRole('button', { name: 'divaClient_fetchText' }).click();

    await expect
      .element(screen.getByRole('textbox', { name: 'DOI' }))
      .toHaveAttribute('aria-invalid', 'true');
    await expect
      .element(screen.getByText('divaClient_fieldRequiredText'))
      .toBeVisible();
    expect(loader).not.toHaveBeenCalled();
  });

  it('marks DOI input invalid when DOI has invalid format', async () => {
    const loader = vi.fn(() => ({ status: 'not_found' }));
    const screen = await renderDoiMenu(loader);
    await screen.getByRole('textbox', { name: 'DOI' }).fill('invalid-doi');
    await screen.getByRole('button', { name: 'divaClient_fetchText' }).click();

    await expect
      .element(screen.getByRole('textbox', { name: 'DOI' }))
      .toHaveAttribute('aria-invalid', 'true');
    await expect
      .element(screen.getByText('divaClient_fieldInvalidFormatText'))
      .toBeVisible();
    expect(loader).not.toHaveBeenCalled();
  });

  it.each([
    ['failed', 'divaClient_doiValidationFailedText'],
    ['rate_limited', 'divaClient_doiRateLimitedText'],
  ])(
    'shows an error message when DOI validation returns %s',
    async (status, message) => {
      const screen = await renderDoiMenu(() => ({
        status,
        message: 'Technical details',
      }));
      await screen
        .getByRole('textbox', { name: 'DOI' })
        .fill('10.1234/example');
      await screen
        .getByRole('button', { name: 'divaClient_fetchText' })
        .click();

      await expect
        .element(screen.getByRole('alert'))
        .toHaveTextContent(message);
      await expect
        .element(screen.getByText('Technical details'))
        .not.toBeInTheDocument();
      await expect
        .element(screen.getByRole('textbox', { name: 'DOI' }))
        .not.toHaveAttribute('aria-invalid', 'true');
    },
  );

  it('navigates to create with the entered DOI', async () => {
    const RoutesStub = createRoutesStub([
      {
        path: '/',
        Component: () => (
          <CreateRecordMenu
            recordType='diva-output'
            validationTypes={[{ value: 'someValue', label: 'someLabel' }]}
            recordTypeTextId={'id'}
            doiInputMetadata={
              { regEx: '.+', textId: 'DOI' } as BFFMetadataTextVariable
            }
          />
        ),
      },
      {
        path: '/diva-output/create',
        Component: () => {
          const location = useLocation();
          const doi = new URLSearchParams(location.search).get('doiToCopyFrom');
          return (
            <>
              <h1>Created from DOI</h1>
              <p>{doi}</p>
            </>
          );
        },
      },
      {
        path: '/validateDoi',
        loader: () =>
          redirect('/diva-output/create?doiToCopyFrom=10.1234%2Fexample'),
        Component: () => null,
      },
    ]);

    const screen = await render(<RoutesStub />);

    await screen
      .getByRole('button', { name: 'divaClient_createFromDoiText' })
      .click();
    await screen.getByRole('textbox', { name: 'DOI' }).fill('10.1234/example');
    await screen.getByRole('button', { name: 'divaClient_fetchText' }).click();

    await expect
      .element(screen.getByRole('heading', { name: 'Created from DOI' }))
      .toBeInTheDocument();
    await expect.element(screen.getByText('10.1234/example')).toBeVisible();
  });
});
