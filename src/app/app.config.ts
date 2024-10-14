import {
  provideHttpClient,
  withFetch,
  withInterceptors,
} from '@angular/common/http';
import { APP_INITIALIZER, ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideClientHydration } from '@angular/platform-browser';
import { provideFileRouter, requestContextInterceptor } from '@analogjs/router';
import { DrawingService } from './services/drawing.service';
import { AppStore } from './app.store';
import { Observable, tap } from 'rxjs';

function initializeAppFactory(drawingService: DrawingService, appStore: AppStore): () => Observable<any> {
  return () => drawingService.getDrawings$()
    .pipe(
      tap(drawings => appStore.drawings = drawings)
    );
 }

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideFileRouter(),
    provideHttpClient(
      withFetch(),
      withInterceptors([requestContextInterceptor])
    ),
    provideClientHydration(),
    {
      provide: APP_INITIALIZER,
      useFactory: initializeAppFactory,
      multi: true,
      deps: [DrawingService, AppStore],
    },
  ],
};
