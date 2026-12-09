import { getMetadataFromDoi } from '@/data/crossRef/getMetadataFromCrossRef.server';
import { createInstance } from 'i18next';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { getDoiData } from '../getDoiData.server';

vi.mock('@/data/crossRef/getMetadataFromCrossRef.server', () => ({
  getMetadataFromDoi: vi.fn(),
}));

describe('getDoiData', () => {
  const i18n = createInstance();

  beforeAll(async () => {
    await i18n.init({ lng: 'en', resources: { en: { translation: {} } } });
  });

  it('returns mapped metadata and a success notification', async () => {
    vi.mocked(getMetadataFromDoi).mockResolvedValueOnce({
      title: ['Example title'],
    });
    const result = await getDoiData('10.1000/success', i18n.t);

    expect(getMetadataFromDoi).toHaveBeenCalledWith('10.1000/success');
    expect(result).toEqual({
      divaOutputFromDoi: {
        output: { titleInfo: { title: { value: 'Example title' } } },
      },
      doiAlert: {
        severity: 'info',
        summary: 'divaClient_doiFetchedSuccessfully',
        details: 'divaClient_doiFetchedSuccessfullyDetail',
      },
    });
  });

  it('returns an error notification when the DOI cannot be fetched', async () => {
    vi.mocked(getMetadataFromDoi).mockRejectedValueOnce(new Error('Not found'));
    const result = await getDoiData('10.1000/missing', i18n.t);

    expect(getMetadataFromDoi).toHaveBeenCalledWith('10.1000/missing');
    expect(result).toEqual({
      divaOutputFromDoi: undefined,
      doiAlert: {
        severity: 'error',
        summary: 'divaClient_doiNotFoundText',
        details: 'divaClient_unknownErrorBodyText',
      },
    });
  });
});