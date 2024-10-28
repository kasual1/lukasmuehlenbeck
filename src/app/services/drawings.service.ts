import { Injectable } from '@angular/core';
import { map, Observable, of } from 'rxjs';
import { Drawing } from '../models/drawing.model';
import { UuidService } from './uuid.service';
import { HttpClient } from '@angular/common/http';
import { BoundingBox, Path } from '../classes/path.class';

@Injectable({ providedIn: 'root' })
export class DrawingsService {
	constructor(private uuidService: UuidService, private http: HttpClient) { }

	getDrawings$(): Observable<Drawing[]> {
		return this.http.get<any>('/api/v1/drawings').pipe(
			map((drawings) => drawings.map((drawing: any) => {
				const boundingBox: BoundingBox = this.getMaxBoundingBoxFromPaths(drawing.paths);
				const viewportWidth = window.innerWidth;
				const viewportHeight = window.innerHeight;

				// Compute scale ratio to fit boundingBox in viewport
				const scaleRatio = Math.min(viewportWidth / boundingBox.width, viewportHeight / boundingBox.height);

				// Compute adjusted translations to fit boundingBox in viewport
				const translateX = (viewportWidth - boundingBox.width * scaleRatio) / 2 - boundingBox.x * scaleRatio;
				const translateY = (viewportHeight - boundingBox.height * scaleRatio) / 2 - boundingBox.y * scaleRatio;

				return {
					id: drawing.id,
					releaseDate: new Date(drawing.releaseDate),
					paths: drawing.paths.map((path: any) => {

						// Adjust points to fit in viewport
						const points: number[][] = path.points.map((point: number[]) => {
							return [point[0] / scaleRatio, point[1] / scaleRatio];
						});


						// Adjust scale to fit in viewport
						const scale = path.scale / scaleRatio;


						return new Path({
							points: points,
							translateX: translateX,
							translateY: translateY,
							scale: scale,
						})
					})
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

	private getMaxBoundingBoxFromPaths(paths: Path[]): BoundingBox {
		// Get all points from all paths
		const points: number[][] = paths.reduce((acc: any[], path) => acc.concat(path.points), []);

		const bbox = points.reduce((acc, point) => {
			return {
				x1: Math.min(acc.x1, point[0]),
				y1: Math.min(acc.y1, point[1]),
				x2: Math.max(acc.x2, point[0]),
				y2: Math.max(acc.y2, point[1])
			}
		}, { x1: Infinity, y1: Infinity, x2: -Infinity, y2: -Infinity });

		return {
			x: bbox.x1,
			y: bbox.y1,
			width: bbox.x2 - bbox.x1,
			height: bbox.y2 - bbox.y1
		}

	}



}