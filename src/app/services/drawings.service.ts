import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Drawing } from '../models/drawing.model';

@Injectable({providedIn: 'root'})
export class DrawingsService {
	constructor() { }

	getDrawings$(): Observable<Drawing[]> {
		return of([
			{
				id: '1',
				title: 'test',
				paths: []
			},
			{
				id: '2',
				title: 'test2',
				paths: []}
		]);
	}
	
}