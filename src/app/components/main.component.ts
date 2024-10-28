import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule, RouterOutlet } from '@angular/router';
import { InfiniteSvgCanvasComponent } from './infinite-svg-canvas.component';
import { DrawingCarouselComponent } from './carousel.component';
import { Subject, switchMap, takeUntil } from 'rxjs';
import { Drawing } from '../models/drawing.model';
import { DrawingsService } from '../services/drawings.service';
import {BreakpointObserver, LayoutModule} from '@angular/cdk/layout';

@Component({
	selector: 'app-main',
	standalone: true,
	imports: [
		CommonModule,
		RouterModule,
		RouterOutlet,
		InfiniteSvgCanvasComponent,
		DrawingCarouselComponent,
		LayoutModule
	],
	template: `
	<app-carousel
		[index]="index"
		[drawings]="drawings"
		(drawingChange)="onDrawingChange($event)"
		(indexChange)="onIndexChange($event)"
	></app-carousel>
  `,
	styles: ``
})
export class MainComponent implements OnInit, OnDestroy {

	@ViewChild(DrawingCarouselComponent)
	carousel!: DrawingCarouselComponent;

	isDestroyed$ = new Subject<boolean>();

	drawings: Drawing[] = [];

	index: number = 0;

	constructor(
		private drawingsService: DrawingsService,
		private router: Router,
		private route: ActivatedRoute,
		private breakpointObserver: BreakpointObserver
	) { }

	ngOnInit(): void {
		this.drawingsService.getDrawings$()
			.pipe(
				takeUntil(this.isDestroyed$)
			)
			.subscribe((drawings) => {
				this.drawings = drawings;
			});

		this.route.params
			.pipe(
				takeUntil(this.isDestroyed$)
			)
			.subscribe(params => {
				this.index = this.getDrawingIndex(params['id']) || 0;
			});

			this.breakpointObserver.observe([
				'(orientation: portrait)',
  				'(orientation: landscape)',
			]).pipe(
				takeUntil(this.isDestroyed$),
				switchMap(() => this.drawingsService.getDrawings$())
			).subscribe(drawings => {
				this.drawings = drawings;
			});
	}

	ngOnDestroy(): void {
		this.isDestroyed$.next(true);
	}

	onDrawingChange(drawing: Drawing): void {
		const json = JSON.stringify({
			...drawing,
			paths: drawing.paths.map(path => path.options)
		});
	}

	onIndexChange(index: number): void {
		if (index < this.drawings.length) {
			this.router.navigate([this.drawings[index].id]);
		}
	}

	private getDrawingIndex(id: string): number {
		const index = this.drawings.findIndex(d => d.id === id);
		return index === -1 ? 0 : index;
	}

}
