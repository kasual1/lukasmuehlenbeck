import { HttpEvent, HttpHandlerFn, HttpRequest, HttpResponse } from "@angular/common/http";
import { finalize, Observable, of, shareReplay, tap } from "rxjs";

const cache: Map<string, HttpEvent<unknown>> = new Map();

// Queue to store ongoing requests
const queue: Map<string, Observable<HttpEvent<unknown>>> = new Map();

export function httpInterceptor(req: HttpRequest<unknown>, next: HttpHandlerFn): Observable<HttpEvent<unknown>> {
	if(req.method !== 'GET') {
		return next(req);
	  }
  
	  // Check if request is currently in queue
	  const queued = queue.get(req.urlWithParams);
	  if(queued) {
		return queued;
	  }
  
	  const cached = cache.get(req.urlWithParams);
	  
	  if(cached) {
		return of(cached);
	  }
  
	  const shared = next(req).pipe(
		tap(event => {
		  if( event instanceof HttpResponse){
			cache.set(req.urlWithParams, event.clone())
		  }
		}),
		// Delete from queue, since the request has been answered
		finalize(() => queue.delete(req.urlWithParams)),
		// Share replay to not cause duplicate subscriptions
		shareReplay()
	  );
  
	  // Add request to queue 
	  queue.set(req.urlWithParams, shared);
  
	  return shared;
}