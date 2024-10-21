import { Injectable } from '@angular/core';
import { map, Observable, of } from 'rxjs';
import { Drawing } from '../models/drawing.model';
import { UuidService } from './uuid.service';
import { HttpClient } from '@angular/common/http';
import { Path } from '../classes/path.class';

@Injectable({ providedIn: 'root' })
export class DrawingsService {
	constructor(private uuidService: UuidService, private http: HttpClient) { }

	getDrawings$(): Observable<Drawing[]> {
		return this.http.get<any>('/api/v1/drawings').pipe(
			map((drawings) => drawings.map((drawing: any) => {
				return {
					id: drawing.id,
					releaseDate: new Date(drawing.releaseDate),
					paths: drawing.paths.map((path: any) => new Path(path))
				}
			}))
		)
	}

	createDrawing(): Drawing {
		return {
			id: this.uuidService.createUuid(),
			releaseDate: new Date(),
			paths: []
		}
	}

}