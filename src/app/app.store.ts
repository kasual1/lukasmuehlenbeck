import { Injectable } from '@angular/core';
import { Drawing } from './models/drawing.model';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({providedIn: 'root'})
export class AppStore {

	private readonly _drawings = new BehaviorSubject<Drawing[]>([]);

	constructor() { }

	get drawings$(): Observable<Drawing[]> {
		return this._drawings.asObservable();
	}

	get drawingsValue(): Drawing[] {
		return this._drawings.getValue();
	}

	set drawings(drawings: Drawing[]) {
		this._drawings.next(drawings);
	}
	
	
}