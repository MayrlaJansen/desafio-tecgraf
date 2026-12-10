import { mergeApplicationConfig, ApplicationConfig } from '@angular/core';
import { provideServerRendering, withRoutes } from '@angular/ssr';

import { appConfig } from './app.config';
import { serverRoutes } from './app.routes.server';
import { API_BASE_URL } from './services/api.config';
import { env } from 'node:process';

const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(withRoutes(serverRoutes)),
    {
      provide: API_BASE_URL,
      useValue: env['API_BASE_URL'] ?? 'http://localhost:8080/api'
    }
  ]
};

export const config = mergeApplicationConfig(appConfig, serverConfig);