import type { Request, Response } from 'express';
import type {
    CrossrefApiResponse,
    CrossrefWork,
} from '../app/data/crossRef/crossRefTypes.ts';

export const devCrossref = (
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
                    publisher: 'Example Publisher',
                    language: 'en',
                    author: [{ given: 'Jane', family: 'Doe' }],
                    issued: { 'date-parts': [[2026, 1, 15]] },
                    'container-title': ['Example Journal'],
                    volume: '12',
                    issue: '3',
                    page: '10-20',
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