import {
  provideHttpClient,
  withFetch,
  withInterceptors,
} from '@angular/common/http';
import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideClientHydration } from '@angular/platform-browser';
import { requestContextInterceptor } from '@analogjs/router';
import { provideRouter } from '@angular/router';
import { MainComponent } from './components/main.component';
import { httpInterceptor } from './interceptors/http.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter([
      {
        path: '',
        component: MainComponent,
      },
      {
        path: ':id',
        component: MainComponent,
      }
    ]),
    provideHttpClient(
      withFetch(),
      withInterceptors([
        requestContextInterceptor,
        httpInterceptor
      ])
    ),
    provideClientHydration(),
  ],
};
