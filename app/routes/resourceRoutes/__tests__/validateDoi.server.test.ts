import { searchRecords } from '@/data/searchRecords.server';
import { TooManyRequestsError } from '@/errorHandling/TooManyRequestsError';
import { describe, expect, it, vi } from 'vitest';

import type { Auth } from '@/auth/Auth';
import type { BFFMember, Dependencies } from '@/cora/bffTypes.server';
import { validateDoi } from '@/routes/resourceRoutes/validateDoi';
import type { BFFDataRecord } from '@/types/record';
import { getMetadataFromDoi } from '@/data/crossRef/getMetadataFromCrossRef.server';
import { NotFoundError } from '@/errorHandling/NotFoundError';

vi.mock('@/data/searchRecords.server');
vi.mock('@/data/crossRef/getMetadataFromCrossRef.server');

describe('validateDoi', async () => {
  it('returns failed when failed to search for Cora records', async () => {
    vi.mocked(searchRecords).mockRejectedValue(
      new Error('Failed to search for Cora records'),
    );

    const doi = '10.1234/example';
    const dependencies = {} as Dependencies;
    const auth = {} as Auth;
    const member = undefined;

    const result = await validateDoi(doi, dependencies, auth, member);

    expect(result.status).toBe('failed');
    expect(result.message).toBe('Failed to search for Cora records');
  });

  it('returns duplicate when cora record with the same DOI exists', async () => {
    vi.mocked(searchRecords).mockResolvedValue({
      totalNo: 1,
      fromNo: 0,
      toNo: 1,
      containDataOfType: 'mixed',
      data: [{ id: '1' } as BFFDataRecord],
    });

    const doi = '10.1234/example';
    const dependencies = {} as Dependencies;
    const auth = {} as Auth;
    const member = {
      id: 'someMember',
      memberPermissionUnit: 'somePermissionUnit',
    } as BFFMember;

    const result = await validateDoi(doi, dependencies, auth, member);

    expect(result.status).toBe('duplicate');
    expect(result.duplicateId).toBe('1');
  });

  // Vi kunde inte hitta någon metadata för detta DOI.
  it('returns not_found when no metadata found by DOI', async () => {
    vi.mocked(searchRecords).mockResolvedValue({
      totalNo: 0,
      fromNo: 0,
      toNo: 0,
      containDataOfType: 'mixed',
      data: [],
    });

    vi.mocked(getMetadataFromDoi).mockRejectedValue(
      new NotFoundError('Resource not found.'),
    );

    const doi = '10.1234/example';
    const dependencies = {} as Dependencies;
    const auth = {} as Auth;
    const member = {
      id: 'someMember',
      memberPermissionUnit: 'somePermissionUnit',
    } as BFFMember;
    const result = await validateDoi(doi, dependencies, auth, member);

    expect(result.status).toBe('not_found');
    expect(result.message).toBe('Resource not found.');
  });

  it('returns failed when failing to fetch metadata by DOI', async () => {
    vi.mocked(searchRecords).mockResolvedValue({
      totalNo: 0,
      fromNo: 0,
      toNo: 0,
      containDataOfType: 'mixed',
      data: [],
    });

    vi.mocked(getMetadataFromDoi).mockRejectedValue(
      new Error('Failed to fetch metadata'),
    );

    const doi = '10.1234/example';
    const dependencies = {} as Dependencies;
    const auth = {} as Auth;
    const member = {
      id: 'someMember',
      memberPermissionUnit: 'somePermissionUnit',
    } as BFFMember;
    const result = await validateDoi(doi, dependencies, auth, member);

    expect(result.status).toBe('failed');
    expect(result.message).toBe('Failed to fetch metadata');
  });

  it('returns rate_limited when fetch metadata by DOI rate limit is hit', async () => {
    vi.mocked(searchRecords).mockResolvedValue({
      totalNo: 0,
      fromNo: 0,
      toNo: 0,
      containDataOfType: 'mixed',
      data: [],
    });

    vi.mocked(getMetadataFromDoi).mockRejectedValue(
      new TooManyRequestsError('Rate limit exceeded'),
    );

    const doi = '10.1234/example';
    const dependencies = {} as Dependencies;
    const auth = {} as Auth;
    const member = {
      id: 'someMember',
      memberPermissionUnit: 'somePermissionUnit',
    } as BFFMember;
    const result = await validateDoi(doi, dependencies, auth, member);

    expect(result.status).toBe('rate_limited');
    expect(result.message).toBe('Rate limit exceeded');
  });

  it('returns valid when no cora results and doi fetch succeeds', async () => {
    vi.mocked(searchRecords).mockResolvedValue({
      totalNo: 0,
      fromNo: 0,
      toNo: 0,
      containDataOfType: 'mixed',
      data: [],
    });

    vi.mocked(getMetadataFromDoi).mockResolvedValue({
      title: ['Example Title'],
    });

    const doi = '10.1234/example';
    const dependencies = {} as Dependencies;
    const auth = {} as Auth;
    const member = {
      id: 'someMember',
      memberPermissionUnit: 'somePermissionUnit',
    } as BFFMember;
    const result = await validateDoi(doi, dependencies, auth, member);

    expect(result.status).toBe('success');
  });
});
