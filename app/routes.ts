import { index, route, type RouteConfig } from '@react-router/dev/routes';

export default [
  index('routes/landingPage/landingPage.tsx'),

  /* Generic record pages */
  route(':recordType', 'routes/record/recordType.tsx', [
    index('routes/record/recordSearch/recordSearch.tsx'),
    route('create', 'routes/record/recordCreate/recordCreate.tsx'),
    route(':recordId', 'routes/record/record.tsx', [
      index('routes/record/recordView.tsx'),
      route('update', 'routes/record/recordUpdate.tsx'),
      route('delete', 'routes/record/recordDelete.tsx'),
      route('trash', 'routes/record/recordTrash.tsx'),
      route('untrash', 'routes/record/recordUntrash.tsx'),
      route('publish', 'routes/record/recordPublish.tsx'),
      route('unpublish', 'routes/record/recordUnpublish.tsx'),
    ]),
  ]),

  /* record type specific pages */
  route('diva-output/:recordId', 'routes/divaOutput/divaOutputView.tsx'),

  /* Auth */
  route('login', 'routes/auth/login.tsx'),
  route('logout', 'routes/auth/logout.tsx'),

  /* Article pages */
  route('article/:articleId', 'routes/article/article.tsx'),

  /* Resource routes */
  route(
    'linkedRecord/:recordType/:recordId',
    'routes/resourceRoutes/getLinkedRecord.ts',
  ),
  route('refreshDefinitions', 'routes/resourceRoutes/refreshDefinitions.ts'),
  route(
    'autocompleteSearch/:searchType',
    'routes/resourceRoutes/autocompleteSearch.ts',
  ),
  route('translations/:lang', 'routes/resourceRoutes/translations.ts'),
  route('binaryRecord', 'routes/resourceRoutes/binaryRecord.ts'),
  route('binary/:id/:name', 'routes/resourceRoutes/binary.ts'),
  route('sitemap.xml', 'routes/resourceRoutes/sitemap/sitemap.ts'),
  route('robots.txt', 'routes/resourceRoutes/robots/robots.ts'),
  route('validateDoi', 'routes/resourceRoutes/validateDoiRoute.ts'),

  /* Dev pages */
  route('design-system', 'routes/docs/designSystem.tsx'),
  route('presentation-playground', 'routes/docs/presentationPlayground.tsx'),
] satisfies RouteConfig;
