import { defineConfig } from 'orval';

export default defineConfig({
  helpdeskApi: {
    input: {
      target: 'http://localhost:8080/v3/api-docs',
    },
    output: {
      client: 'angular',
      mode: 'tags-split',
      target: 'src/app/api/generated/helpdesk-api.ts',
      schemas: 'src/app/api/generated/models',
      clean: true,
      prettier: true,
      override: {
        angular: {
          provideIn: 'root',
          retrievalClient: 'httpClient',
        },
      },
    },
  },
});
