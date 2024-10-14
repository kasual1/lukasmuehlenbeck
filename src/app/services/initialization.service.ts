import { Injectable } from "@angular/core";
import { DrawingsService } from "./drawings.service";
import { tap } from "rxjs";
import { AppStore } from "../app.store";

@Injectable({ providedIn: 'root' })
export class InitializationService {
  constructor(private drawingsService: DrawingsService,private appStore: AppStore) {}

  init() {
	debugger;
	return this.drawingsService.getDrawings$().pipe(
		tap((drawings) => this.appStore.drawings = drawings)
	)
  }
}