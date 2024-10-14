import { CanActivateFn, Router } from '@angular/router';
import { AppStore } from '../app.store';
import { inject } from '@angular/core';

export const routeGuard: CanActivateFn = (route, state) => {
  const appStore = inject(AppStore);
  const index = appStore.drawingsValue.findIndex(drawing => drawing.id === route.params['id']);

  if (index === -1) {
    inject(Router).navigate([appStore.drawingsValue[0].id]);
    return false;
  } else {
    return true;
  }
};
