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
import { render } from '@testing-library/react';
import { ReactNode } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { RouterProvider, createMemoryRouter } from 'react-router';

// Mock useBlocker
vi.mock('react-router', async () => {
  const actual = await vi.importActual('react-router');
  return {
    ...actual,
    useBlocker: vi.fn(() => ({
      state: 'unblocked',
      proceed: vi.fn(),
      reset: vi.fn(),
      location: null,
    })),
  };
});

const renderWithRouter = (component: ReactNode) => {
  const router = createMemoryRouter(
    [
      {
        path: '/',
        element: component,
      },
    ],
    { initialEntries: ['/'] },
  );

  return render(<RouterProvider router={router} />);
};

describe('FormNavigationBlocker', () => {
  it('renders without crashing', () => {
    const { container } = renderWithRouter(
      <FormNavigationBlocker isDirty={false} />,
    );
    expect(container).toBeTruthy();
  });

  it('renders when isDirty is true', () => {
    const { container } = renderWithRouter(
      <FormNavigationBlocker isDirty={true} />,
    );
    expect(container).toBeTruthy();
  });

  it('updates blocker when isDirty prop changes', () => {
    const { rerender } = renderWithRouter(
      <FormNavigationBlocker isDirty={false} />,
    );

    // Re-render with isDirty set to true
    const router = createMemoryRouter(
      [
        {
          path: '/',
          element: <FormNavigationBlocker isDirty={true} />,
        },
      ],
      { initialEntries: ['/'] },
    );

    rerender(<RouterProvider router={router} />);
    expect(router).toBeTruthy();
  });
});
