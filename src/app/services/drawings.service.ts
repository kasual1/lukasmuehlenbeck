import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Drawing } from '../models/drawing.model';
import { UuidService } from './uuid.service';
import { HttpClient } from '@angular/common/http';
import { BoundingBox, Object } from '../classes/path.class';

@Injectable({ providedIn: 'root' })
export class DrawingsService {
	constructor(private uuidService: UuidService, private http: HttpClient) { }

	getDrawings$(): Observable<Drawing[]> {
		return this.http.get<any>('/api/v1/drawings').pipe(
			map((drawings) => drawings.map((drawing: any) => {
				const boundingBox: BoundingBox = this.getMaxBoundingBoxFromPaths(drawing.paths);
				const viewportWidth = window.innerWidth;
				const viewportHeight = window.innerHeight;

				const isHorizontal = viewportWidth > viewportHeight;

				const paddingPercentage = isHorizontal ? 0.6 : 0.2;
        		const padding = Math.min(viewportWidth, viewportHeight) * paddingPercentage;

				//Apply padding to bounding box
				const paddedBoundingBox = {
					x: boundingBox.x - padding,
					y: boundingBox.y - padding,
					width: boundingBox.width + 2 * padding,
					height: boundingBox.height + 2 * padding
				}

				// Compute scale ratio to fit boundingBox in viewport
				const scaleRatio = Math.min(viewportWidth / paddedBoundingBox.width, viewportHeight / paddedBoundingBox.height);

				// Compute translateX and translateY to center boundingBox in viewport
				const translateX = (viewportWidth - paddedBoundingBox.width * scaleRatio) / 2 - paddedBoundingBox.x * scaleRatio;
				const translateY = (viewportHeight - paddedBoundingBox.height * scaleRatio) / 2 - paddedBoundingBox.y * scaleRatio;

				return {
					id: drawing.id,
					releaseDate: new Date(drawing.releaseDate),
					paths: drawing.paths.map((path: any) => {


						// Adjust scale to fit in viewport
						const scale = path.scale / scaleRatio;

						return new Object({
							points: path.points,
							translateX: path.translateX,
							translateY: path.translateY,
							scale: scale,
						})
					}),
					translateX: translateX,
					translateY: translateY
				}
			}))
		)
	}

	createDrawing(): Drawing {
		return {
			id: this.uuidService.createUuid(),
			releaseDate: new Date(),
			objects: [],
			translateX: 0,
			translateY: 0
		}
	}

	private getMaxBoundingBoxFromPaths(paths: Object[]): BoundingBox {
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