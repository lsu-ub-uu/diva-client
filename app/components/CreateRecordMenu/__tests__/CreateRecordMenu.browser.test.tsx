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
import { describe, expect, it } from 'vitest';

describe('CreateRecordMenu', () => {
  it('renders a link when one validation type', async () => {
    const RoutesStub = createRoutesStub([
      {
        path: '/',
        Component: () => (
          <CreateRecordMenu
            validationTypes={[{ value: 'someValue', label: 'someLabel' }]}
            recordTypeTextId={'id'}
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
          <CreateRecordMenu validationTypes={null} recordTypeTextId={'id'} />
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
      .element(screen.getByRole('heading', { name: 'divaClient_enterDoiText' }))
      .toBeInTheDocument();
    await expect
      .element(screen.getByRole('textbox', { name: 'DOI' }))
      .toBeInTheDocument();
    await expect
      .element(screen.getByRole('button', { name: 'divaClient_cancelText' }))
      .toBeInTheDocument();
  });

  it('marks the DOI input invalid when DOI validation fails', async () => {
    const RoutesStub = createRoutesStub([
      {
        path: '/',
        Component: () => (
          <CreateRecordMenu
            recordType='diva-output'
            validationTypes={[{ value: 'someValue', label: 'someLabel' }]}
            recordTypeTextId={'id'}
          />
        ),
      },
      {
        path: '/validatedoi',
        loader: () => ({ alert: { summary: 'DOI validation failed' } }),
        Component: () => null,
      },
    ]);

    const screen = await render(<RoutesStub />);

    await screen.getByRole('button', { name: 'Open dialog' }).click();
    await screen.getByRole('textbox', { name: 'DOI' }).fill('invalid-doi');
    await screen.getByRole('button', { name: 'Submit' }).click();

    await expect
      .element(screen.getByRole('textbox', { name: 'DOI' }))
      .toHaveAttribute('aria-invalid', 'true');
    await expect
      .element(screen.getByText('DOI validation failed'))
      .toBeVisible();
  });

  it('navigates to create with the entered DOI', async () => {
    const RoutesStub = createRoutesStub([
      {
        path: '/',
        Component: () => (
          <CreateRecordMenu
            recordType='diva-output'
            validationTypes={[{ value: 'someValue', label: 'someLabel' }]}
            recordTypeTextId={'id'}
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
        path: '/validatedoi',
        loader: () =>
          redirect('/diva-output/create?doiToCopyFrom=10.1234%2Fexample'),
        Component: () => null,
      },
    ]);

    const screen = await render(<RoutesStub />);

    await screen.getByRole('button', { name: 'Open dialog' }).click();
    await screen.getByRole('textbox', { name: 'DOI' }).fill('10.1234/example');
    await screen.getByRole('button', { name: 'Submit' }).click();

    await expect
      .element(screen.getByRole('heading', { name: 'Created from DOI' }))
      .toBeInTheDocument();
    await expect.element(screen.getByText('10.1234/example')).toBeVisible();
  });
});
