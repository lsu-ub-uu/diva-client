import { sessionContext } from '@/auth/sessionMiddleware.server';
import { action, getDoiFieldLabelKeys, loader } from '@/routes/record/recordCreate';
import { RouterContextProvider } from 'react-router';
import { createFormData } from 'remix-hook-form';
import { i18nContext } from 'server/i18n';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as yup from 'yup';

const {
    createDefaultValuesMock,
    getFormDefinitionMock,
    getRecordMock,
    mapDoiMock,
    commitSessionMock,
    getSessionFromCookieMock,
    sessionFlashMock,
    generateSchemaMock,
} = vi.hoisted(() => ({
    createDefaultValuesMock: vi.fn(),
    getFormDefinitionMock: vi.fn(
        (dependencies: unknown, validationTypeId: string, mode: string) => {
            void dependencies;
            void mode;
            return {
                validationTypeId,
                form: { tooltip: { title: 'recordTitle' } },
            };
        },
    ),
    getRecordMock: vi.fn(),
    mapDoiMock: vi.fn(),
    commitSessionMock: vi.fn(),
    getSessionFromCookieMock: vi.fn(),
    sessionFlashMock: vi.fn(),
    generateSchemaMock: vi.fn(),
}));

vi.mock('@/components/FormGenerator/validation/yupSchema', () => ({
    generateYupSchemaFromFormSchema: (...args: unknown[]) =>
        generateSchemaMock(...args),
}));

vi.mock('@/auth/sessions.server', () => ({
    commitSession: (...args: unknown[]) => commitSessionMock(...args),
    getSessionFromCookie: (...args: unknown[]) =>
        getSessionFromCookieMock(...args),
}));

vi.mock('server/dependencies/depencencies', () => ({
    getDependencies: async () => ({
        recordTypePool: { get: () => ({ textId: 'output' }) },
    }),
}));

vi.mock('@/auth/createUser', () => ({ createUser: () => undefined }));

vi.mock('@/utils/getMemberFromHostname', () => ({
    getMemberFromHostname: () => undefined,
}));

vi.mock('@/utils/mapDoiToDefaultValue', () => ({
    mapDoiToDefaultValue: (...args: unknown[]) => mapDoiMock(...args),
}));

vi.mock('@/data/getValidationTypes.server', () => ({
    getValidationTypes: () => [
        { value: 'type-a', label: 'Type A' },
        { value: 'type-b', label: 'Type B' },
    ],
}));

vi.mock('@/data/getFormDefinitionByValidationTypeId.server', () => ({
    getFormDefinitionByValidationTypeId: (
        dependencies: unknown,
        validationTypeId: string,
        mode: string,
    ) => getFormDefinitionMock(dependencies, validationTypeId, mode),
}));

vi.mock('@/data/getRecordByRecordTypeAndRecordId.server', () => ({
    getRecordByRecordTypeAndRecordId: (...args: unknown[]) =>
        getRecordMock(...args),
}));

vi.mock(
    '@/components/FormGenerator/defaultValues/defaultValues',
    async (importOriginal) => {
        const actual =
            await importOriginal<
                typeof import('@/components/FormGenerator/defaultValues/defaultValues')
            >();
        return {
            ...actual,
            createDefaultValuesFromFormSchema: (...args: unknown[]) =>
                createDefaultValuesMock(...args),
        };
    },
);

const createLoaderArgs = (
    search: string,
    auth: unknown = { data: { token: 'test-token' } },
    pathname = '/diva-output/create',
) => {
    const request = new Request(`http://localhost${pathname}${search}`);
    const context = new RouterContextProvider();
    context.set(
        sessionContext,
        { auth, notification: undefined } as never,
    );
    context.set(i18nContext, { t: (key: string) => key } as never);
    return {
        request,
        url: new URL(request.url),
        context,
        params: { recordType: 'diva-output' },
        pattern: '/:recordType/create',
    };
};

describe('record creation regular loader', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('uses the DOI validation type to load the form', async () => {
        mapDoiMock.mockResolvedValue({
            output: {
                recordInfo: {
                    validationType: { value: 'publication_journal-article' },
                },
            },
        });
        const args = createLoaderArgs(
            '?doiToCopyFrom=10.1111%2Fcei.13591',
            undefined,
            '/divaclient/diva-output/create.data',
        );

        const result = await loader(args);

        expect(result).toMatchObject({
            formDefinition: { validationTypeId: 'publication_journal-article' },
        });
        expect(getFormDefinitionMock).toHaveBeenCalledWith(
            expect.anything(),
            'publication_journal-article',
            'create',
        );
    });

    it('does not look up DOI values when the user has no auth', async () => {
        createDefaultValuesMock.mockReturnValue({ output: {} });

        await loader(
            createLoaderArgs(
                '?doiToCopyFrom=10.1111%2Fcei.13591&validationType=publication_journal-article',
                null,
            ),
        );

        expect(mapDoiMock).not.toHaveBeenCalled();
    });

    it('merges DOI values into defaults when the type is selected', async () => {
        mapDoiMock.mockResolvedValue({
            output: {
                titleInfo: { title: { value: 'Imported title' } },
            },
        });
        createDefaultValuesMock.mockImplementation(
            (_form: unknown, values: unknown) => values,
        );

        const result = await loader(
            createLoaderArgs(
                '?doiToCopyFrom=10.1000%2Fexample&validationType=publication_journal-article',
            ),
        );

        expect(result).toMatchObject({
            doiValues: {
                output: {
                    titleInfo: { title: { value: 'Imported title' } },
                },
            },
            defaultValues: {
                output: {
                    titleInfo: { title: { value: 'Imported title' } },
                },
            },
        });
    });

    it('keeps copied record roots ahead of DOI values', async () => {
        mapDoiMock.mockResolvedValue({
            output: {
                titleInfo: { title: { value: 'Imported title' } },
            },
        });
        const copiedValues = {
            output: { titleInfo: { title: { value: 'Copied title' } } },
        };
        createDefaultValuesMock.mockImplementation(
            (_form: unknown, copyFromValues: unknown) =>
                copyFromValues ?? copiedValues,
        );
        getRecordMock.mockResolvedValue({ data: copiedValues });

        const result = await loader(
            createLoaderArgs(
                '?copyFrom=123&doiToCopyFrom=10.1000%2Fexample&validationType=publication_journal-article',
            ),
        );

        expect(result).toMatchObject({
            defaultValues: copiedValues,
        });
    });

    it('redirects to search and flashes an error for an unsuccessful DOI lookup', async () => {
        mapDoiMock.mockRejectedValue(new Error('Not found'));
        getSessionFromCookieMock.mockResolvedValue({ flash: sessionFlashMock });
        commitSessionMock.mockResolvedValue('session-cookie');

        const result = await loader(
            createLoaderArgs(
                '?doiToCopyFrom=10.1000%2Fmissing&validationType=publication_journal-article',
            ),
        );

        expect(result).toBeInstanceOf(Response);
        const response = result as Response;
        const location = new URL(
            response.headers.get('Location')!,
            'http://localhost',
        );
        expect(location.pathname).toBe('/diva-output');
        expect(response.headers.get('Set-Cookie')).toBe('session-cookie');
        expect(sessionFlashMock).toHaveBeenCalledWith(
            'notification',
            expect.objectContaining({
                severity: 'error',
                summary: 'divaClient_missingDoiText',
            }),
        );
    });
});

describe('record creation action', () => {
    it('validates DOI form values using the submitted validation type', async () => {
        vi.clearAllMocks();
        generateSchemaMock.mockReturnValue(
            yup.object({ output: yup.object({ title: yup.string().required('required') }) }),
        );
        const values = {
            output: {
                recordInfo: { validationType: { value: 'publication_journal-article' } },
                title: '',
            },
        };
        const args = createLoaderArgs('?doiToCopyFrom=10.1000%2Fexample');
        const request = new Request(args.request.url, {
            method: 'POST',
            body: createFormData(values),
        });

        const result = await action({ ...args, request });

        expect(getFormDefinitionMock).toHaveBeenCalledWith(
            expect.anything(),
            'publication_journal-article',
            'create',
        );
        expect(result).toMatchObject({
            defaultValues: values,
            errors: { output: { title: { message: 'required' } } },
        });
    });
});

describe('getDoiFieldLabelKeys', () => {
    it('gets DOI field label keys from the selected form schema', () => {
        const formComponent = {
            name: 'root',
            type: 'group',
            label: 'rootLabelTextId',
            showLabel: true,
            components: [
                {
                    name: 'title',
                    type: 'textVariable',
                    label: 'translatedTitleTextId',
                    showLabel: true,
                    inputType: 'input',
                },
                {
                    name: 'namePart',
                    type: 'textVariable',
                    label: 'translatedGivenNameTextId',
                    showLabel: true,
                    inputType: 'input',
                    attributes: [{ name: 'type', finalValue: 'given' }],
                },
            ],
        } as never;

        expect(getDoiFieldLabelKeys(formComponent)).toEqual({
            root: 'rootLabelTextId',
            title: 'translatedTitleTextId',
            namePart_type_given: 'translatedGivenNameTextId',
        });
    });
});