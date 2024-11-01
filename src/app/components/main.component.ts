import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ActivatedRoute,
  Router,
  RouterModule,
  RouterOutlet,
} from '@angular/router';
import { InfiniteSvgCanvasComponent } from './infinite-svg-canvas.component';
import { DrawingCarouselComponent } from './carousel.component';
import { combineLatest, fromEvent, Subject, takeUntil } from 'rxjs';
import { Drawing } from '../models/drawing.model';
import { DrawingsService } from '../services/drawings.service';
import { LayoutModule } from '@angular/cdk/layout';

@Component({
  selector: 'app-main',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    RouterOutlet,
    InfiniteSvgCanvasComponent,
    DrawingCarouselComponent,
    LayoutModule,
  ],
  template: `
    <app-carousel
      [index]="index"
      [drawings]="drawings"
      (drawingChange)="onDrawingChange($event)"
      (indexChange)="onIndexChange($event)"
    ></app-carousel>
  `,
  styles: ``,
})
export class MainComponent implements OnInit, OnDestroy {
  @ViewChild(DrawingCarouselComponent)
  carousel!: DrawingCarouselComponent;

  isDestroyed$ = new Subject<boolean>();

  drawings: Drawing[] = [];

  index: number = 0;

  logChanges = false;

  constructor(
    private drawingsService: DrawingsService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.drawingsService
      .getDrawings$()
      .pipe(takeUntil(this.isDestroyed$))
      .subscribe((drawings) => {
        this.drawings = drawings;
      });

    combineLatest([this.drawingsService.getDrawings$(), this.route.params])
      .pipe(takeUntil(this.isDestroyed$))
      .subscribe(([drawings, params]) => {
        this.index = this.getDrawingIndex(params['id'], drawings) || 0;
      });

    fromEvent(window, 'resize')
      .pipe(takeUntil(this.isDestroyed$))
      .subscribe(() => {
        this.drawingsService.getDrawings$().subscribe((drawings) => {
          this.drawings = drawings;
        });
      });
  }

  ngOnDestroy(): void {
    this.isDestroyed$.next(true);
  }

  onDrawingChange(drawing: Drawing): void {
    if (this.logChanges) {
      const json = JSON.stringify({
        ...drawing,
        paths: drawing.paths.map((path) => path.options),
      });

      console.log(json);
    }
  }

  onIndexChange(index: number): void {
    if (index < this.drawings.length) {
      this.router.navigate([this.drawings[index].id]);
    }
  }

  private getDrawingIndex(id: string, drawings: Drawing[]): number {
    const index = drawings.findIndex((d) => d.id === id);
    return index === -1 ? 0 : index;
  }
}
