import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideAnimations } from '@angular/platform-browser/animations';

import { routes } from './app.routes';
import { provideToastr } from 'ngx-toastr';

// Authentication configuration
import { provideHttpClient, withInterceptors, withXhr } from '@angular/common/http';
import { authInterceptor } from 'angular-auth-oidc-client';
import { provideOidcAuth } from './config/auth.config';

export const appConfig: ApplicationConfig = {
  providers: [
    provideOidcAuth(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideAnimations(),
    provideToastr(),
    provideHttpClient(withXhr(), withInterceptors([authInterceptor()]))
  ]
};
