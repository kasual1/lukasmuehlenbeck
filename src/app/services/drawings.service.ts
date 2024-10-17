import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Drawing } from '../models/drawing.model';
import { UuidService } from './uuid.service';

@Injectable({providedIn: 'root'})
export class DrawingsService {
	constructor(private uuidService: UuidService) { }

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

	createDrawing(): Drawing {
		return {
			id: this.uuidService.createUuid(),
			paths: []
		}
	}
	
}