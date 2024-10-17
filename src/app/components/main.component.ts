import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule, RouterOutlet } from '@angular/router';
import { InfiniteSvgCanvasComponent } from './infinite-svg-canvas.component';
import { DrawingCarouselComponent } from './carousel.component';
import { Subject, takeUntil } from 'rxjs';
import { Drawing } from '../models/drawing.model';
import { DrawingsService } from '../services/drawings.service';

@Component({
	selector: 'app-main',
	standalone: true,
	imports: [
		CommonModule,
		RouterModule,
		RouterOutlet,
		InfiniteSvgCanvasComponent,
		DrawingCarouselComponent
	],
	template: `
   <app-carousel
    [index]="index"
    [drawings]="drawings"
    (add)="onAdd()"
    (remove)="onRemove($event)"
    (drawingChange)="onDrawingChange($event)"
    (indexChange)="onIndexChange($event)"
  ></app-carousel>
  `,
	styles: ``
})
export class MainComponent implements OnInit, OnDestroy {
	isDestroyed$ = new Subject<boolean>();

	drawings: Drawing[] = [];

	index: number = 0;

	constructor(
		private drawingsService: DrawingsService,
		private router: Router,
		private route: ActivatedRoute
	) { }

	ngOnInit(): void {

		this.drawingsService.getDrawings$()
			.pipe(
				takeUntil(this.isDestroyed$)
			)
			.subscribe((drawings) => {
				this.drawings = drawings;
				this.index = this.getDrawingIndex(this.route.snapshot.params['id']);
			});
	}

	ngOnDestroy(): void {
		this.isDestroyed$.next(true);
	}

	onDrawingChange(drawing: Drawing): void {
		const index = this.drawings.findIndex(d => d.id === drawing.id);
		this.drawings[index] = drawing;
	}

	onIndexChange(index: number): void {
		this.router.navigate([this.drawings[index].id]);
	}

	onAdd(): void {
		const newDrawing = this.drawingsService.createDrawing();
		this.drawings = [newDrawing, ...this.drawings];
		this.router.navigate([newDrawing.id]);
	}

	onRemove(drawing: Drawing): void {
		const index = this.drawings.findIndex(d => d.id === drawing.id);
		this.drawings = this.drawings.filter(d => d.id !== drawing.id);

		if (this.drawings.length === 0) {
			this.onAdd();
		} else {
			this.router.navigate([this.drawings[index - 1].id]);
		}
	}

	private getDrawingIndex(id: string): number {
		const index = this.drawings.findIndex(d => d.id === id);
		return index === -1 ? 0 : index;
	}

}
