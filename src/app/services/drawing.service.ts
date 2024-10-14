import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Drawing } from '../models/drawing.model';
import { UuidService } from './uuid.service';
import { Path } from '../classes/path.class';

@Injectable({ providedIn: 'root' })
export class DrawingService {

	constructor(private uuidService: UuidService) { }

	getDrawings$(): Observable<Drawing[]> {
    const items: { [key: string]: any } = {};

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('kritzel-')) {
        const value = localStorage.getItem(key);
        if (value) {
          items[key] = JSON.parse(value);
        }
      }
    }


    return of(Object.values(items).reverse().map((item: any) => {
      return {
        ...item,
        paths: item.paths.map((path: any) => Path.fromJSON(path))
      };
    }));

	}

	createDrawing(): Drawing {
		return {
			id: this.uuidService.createUuid(),
			paths: []
		}
	}

  loadDrawing(id: string): Drawing | undefined {
    const drawing = localStorage.getItem(id);
    if (drawing) {
      const parsedDrawing = JSON.parse(drawing);
      return {
        ...parsedDrawing,
        paths: parsedDrawing.paths.map((path: any) => Path.fromJSON(path))
      };
    }
    return undefined;
  }

  saveDrawing(drawing: Drawing): void {
    const jsonSerializableDrawing = {
      ...drawing,
      paths: drawing.paths.map(path => path.toJSON())
    }
    localStorage.setItem(`kritzel-${drawing.id}`, JSON.stringify(jsonSerializableDrawing));
  }

  removeDrawing(drawing: Drawing): void {
    localStorage.removeItem(`kritzel-${drawing.id}`);
  }

}
