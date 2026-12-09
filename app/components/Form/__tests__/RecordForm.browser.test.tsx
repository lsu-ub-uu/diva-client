import { createAlternativePresentationFormDef } from '@/__mocks__/data/form/alternativePresentation';
import { formDefWithTextVar } from '@/__mocks__/data/form/textVar';
import { RecordForm } from '@/components/Form/RecordForm';
import { createDefaultValuesFromFormSchema } from '@/components/FormGenerator/defaultValues/defaultValues';
import type {
  FormComponentCollVar,
  RecordFormSchema,
} from '@/components/FormGenerator/types';
import { describe, expect, it } from 'vitest';
import { createMemoryRouter, Link, RouterProvider } from 'react-router';
import { render } from 'vitest-browser-react';
import { RecordFormWithRoutesStub } from './RecordFormTestHelper';

describe('RecordForm', () => {
  const renderNavigationForm = () =>
    render(
      <RouterProvider
        router={createMemoryRouter([
          {
            path: '/',
            element: (
              <>
                <Link to='/other'>Leave form</Link>
                <RecordForm
                  formSchema={formDefWithTextVar}
                  defaultValues={createDefaultValuesFromFormSchema(
                    formDefWithTextVar,
                    {
                      someRootNameInData: {
                        someNameInData: { value: 'a' },
                        someNumberVariableNameInData: { value: '5' },
                      },
                    },
                  )}
                />
              </>
            ),
          },
          {
            path: '/other',
            element: <h1>Other page</h1>,
          },
        ])}
      />,
    );

  it('blocks navigation after editing and allows cancelling or leaving', async () => {
    const screen = await renderNavigationForm();
    await screen.getByRole('textbox', { name: 'someLabelTextId' }).fill('b');
    await screen.getByRole('link', { name: 'Leave form' }).click();

    const dialog = screen.getByRole('dialog', { includeHidden: true });
    await expect.element(dialog).toBeVisible();
    await expect
      .element(screen.getByRole('heading', { name: 'Other page' }))
      .not.toBeInTheDocument();

    await screen
      .getByRole('button', {
        name: 'divaClient_unsavedChangesCancelButtonText',
      })
      .click();
    await expect.element(dialog).not.toBeVisible();
    await expect
      .element(screen.getByRole('textbox', { name: 'someLabelTextId' }))
      .toHaveValue('b');

    await screen.getByRole('link', { name: 'Leave form' }).click();
    await expect.element(dialog).toBeVisible();
    await screen
      .getByRole('button', {
        name: 'divaClient_unsavedChangesConfirmButtonText',
      })
      .click();
    await expect
      .element(screen.getByRole('heading', { name: 'Other page' }))
      .toBeVisible();
  });

  it('allows navigation after restoring the original field value', async () => {
    const screen = await renderNavigationForm();
    const input = screen.getByRole('textbox', { name: 'someLabelTextId' });
    await input.fill('b');
    await screen.getByRole('link', { name: 'Leave form' }).click();
    await expect.element(screen.getByRole('dialog')).toBeVisible();
    await screen
      .getByRole('button', {
        name: 'divaClient_unsavedChangesCancelButtonText',
      })
      .click();

    await input.fill('a');
    await screen.getByRole('link', { name: 'Leave form' }).click();
    await expect
      .element(screen.getByRole('heading', { name: 'Other page' }))
      .toBeVisible();
  });

  it('allows navigation without editing the form', async () => {
    const screen = await renderNavigationForm();
    await screen.getByRole('link', { name: 'Leave form' }).click();
    await expect
      .element(screen.getByRole('heading', { name: 'Other page' }))
      .toBeVisible();
  });

  it('expands accordion when validation error ', async () => {
    const screen = await render(
      <RecordFormWithRoutesStub
        formSchema={createAlternativePresentationFormDef(
          'singleInitiallyHidden',
          'someTitle',
          false,
        )}
      />,
    );

    await expect
      .element(screen.getByRole('textbox', { name: 'someLabelTextId' }))
      .not.toBeInTheDocument();

    await screen
      .getByRole('button', { name: /divaClient_SubmitButtonText/ })
      .click();

    await expect
      .element(screen.getByRole('textbox', { name: 'someLabelTextId' }))
      .toBeVisible();
    await expect
      .element(screen.getByRole('textbox', { name: 'someLabelTextId' }))
      .toBeInvalid();
  });

  it('is possible to move a filterable combobox up', async () => {
    const formSchema: RecordFormSchema = {
      validationTypeId: 'someValidationTypeId',
      form: {
        type: 'group',
        presentationId: 'someRootNameInDataPGroup',
        showLabel: true,
        label: 'someRootFormGroupText',
        name: 'someRootNameInData',
        repeat: {
          repeatMin: 1,
          repeatMax: 1,
        },
        tooltip: {
          title: 'textId345',
          body: 'defTextId678',
        },
        components: [
          {
            type: 'collectionVariable',
            presentationId: 'someNameInDataVar',
            name: 'someNameInData',
            label: 'someLabelTextId',
            showLabel: true,
            mode: 'input',
            placeholder: 'someEmptyTextId',
            options: Array.from({ length: 30 }, (_, i) => ({
              label: `Option ${i + 1}`,
              value: `option${i + 1}`,
            })),
            repeat: {
              repeatMin: 0,
              repeatMax: 99999,
              minNumberOfRepeatingToShow: 2,
            },
          } satisfies FormComponentCollVar,
        ],
        mode: 'input',
      },
    };

    const screen = await render(
      <RecordFormWithRoutesStub formSchema={formSchema} />,
    );

    const comboboxes = screen.getByRole('combobox', {
      name: 'someLabelTextId',
    });

    await comboboxes.first().click();
    await screen
      .getByRole('option', {
        name: 'Option 1',
        exact: true,
      })
      .first()
      .click();

    await comboboxes.last().click();
    await screen
      .getByRole('option', {
        name: 'Option 2',
        exact: true,
      })
      .last()
      .click();

    await expect.element(comboboxes.first()).toHaveTextContent('Option 1');
    await expect.element(comboboxes.last()).toHaveTextContent('Option 2');

    await screen
      .getByRole('button', { name: 'divaClient_moveFieldUpText' })
      .last()
      .click();

    await expect.element(comboboxes.first()).toHaveTextContent('Option 2');
    await expect.element(comboboxes.last()).toHaveTextContent('Option 1');
  });
});
