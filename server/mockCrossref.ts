import type { Request, Response } from 'express';
import type {
  CrossrefApiResponse,
  CrossrefWork,
} from '../app/data/crossRef/crossRefTypes.ts';

export const mockCrossref = (
  req: Request<{ doi: string[] }>,
  res: Response,
) => {
  switch (req.params.doi.join('/')) {
    case '10.1000/success':
      res.json({
        status: 'ok',
        'message-type': 'work',
        'message-version': '1.0.0',
        message: {
          DOI: '10.1000/success',
          URL: 'https://doi.org/10.1000/success',
          type: 'journal-article',
          title: ['Example Title'],
          'original-title': ['Example Original Title'],
          'short-title': ['Example Short Title'],
          subtitle: ['Example Subtitle', 'Another Subtitle', 'Third Subtitle'],
          publisher: 'Example Publisher',
          language: 'en',
          reference: [{ key: 'ref1', DOI: '10.1000/cited' }],
          'reference-count': 1,
          'references-count': 1,
          'is-referenced-by-count': 5,
          prefix: '10.1000',
          member: '123',
          author: [
            {
              given: 'Jane',
              family: 'Doe',
              ORCID: 'https://orcid.org/0000-0000-0000-0000',
              'authenticated-orcid': false,
              affiliation: [
                { name: 'University of Test, Sweden' },
                { name: 'University of Test2, Uppsala, Sweden' },
              ],
              role: [{ vocabulary: 'crossref', role: 'author' }],
            },
          ],
          created: {
            'date-parts': [[2026, 1, 15]],
            'date-time': '2026-01-15T00:00:00Z',
            timestamp: Date.UTC(2026, 0, 15),
          },
          deposited: {
            'date-parts': [[2026, 1, 16]],
            'date-time': '2026-01-16T00:00:00Z',
            timestamp: Date.UTC(2026, 0, 16),
          },
          indexed: {
            'date-parts': [[2026, 1, 17]],
            'date-time': '2026-01-17T00:00:00Z',
            timestamp: Date.UTC(2026, 0, 17),
          },
          issued: { 'date-parts': [[2026, 1, 15]] },
          posted: { 'date-parts': [[2025, 12, 1]] },
          accepted: { 'date-parts': [[2025, 11, 20]] },
          'update-to': [
            {
              updated: { 'date-parts': [[2026, 3, 24]] },
              type: 'retracted',
              label: 'Retracted',
              DOI: '10.1000/success',
            },
          ],
          'container-title': ['Example Journal'],
          'short-container-title': ['Example J.'],
          'group-title': 'Example Group',
          volume: '12',
          issue: '3',
          page: '10-20',
          'article-number': '3',
          'published-print': { 'date-parts': [[2026, 1, 15]] },
          'published-online': { 'date-parts': [[2026, 1, 10]] },
          subject: ['Life Sciences', 'Health Sciences'],
          ISSN: ['0009-9104', '1365-2249'],
          'issn-type': [
            { value: '0009-9104', type: 'print' },
            { value: '1365-2249', type: 'electronic' },
          ],
          ISBN: ['978-92-893-8293-9', '978-92-893-8294-6'],
          license: [
            {
              start: { 'date-parts': [[2021, 11, 16]] },
              'content-version': 'vor',
              'delay-in-days': 0,
              URL: 'https://creativecommons.org/licenses/by-nc-nd/4.0/',
            },
          ],
        },
      } satisfies CrossrefApiResponse<CrossrefWork>);
      break;
    case '10.1000/rate-limit':
      res.status(429).send('Rate limit exceeded.');
      break;
    case '10.1000/server-error':
      res.status(500).send('Internal server error.');
      break;
    default:
      res.status(404).send('Resource not found.');
  }
};
