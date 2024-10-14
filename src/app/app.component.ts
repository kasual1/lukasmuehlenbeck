import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  NavigationEnd,
  Router,
  RouterModule,
  RouterOutlet,
} from '@angular/router';
import { InfiniteSvgCanvasComponent } from './components/infinite-svg-canvas.component';
import { filter, Subject, takeUntil } from 'rxjs';
import { DrawingCarouselComponent } from './components/carousel.component';
import { Drawing } from './models/drawing.model';
import { DrawingService } from './services/drawing.service';
import { AppStore } from './app.store';

@Component({
  selector: 'app-root',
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
  styles: ``,
})
export class AppComponent implements OnInit, OnDestroy {
  isDestroyed$ = new Subject<boolean>();

  drawings: Drawing[] = [];

  index: number = 0;

  constructor(
    private drawingService: DrawingService,
    private appStore: AppStore,
    private router: Router,
  ) { }

  ngOnInit(): void {
    this.appStore.drawings$
      .pipe(
        takeUntil(this.isDestroyed$)
      )
      .subscribe(drawings => {
        this.drawings = drawings;
      });

    this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd),
        takeUntil(this.isDestroyed$)
      )
      .subscribe((event: any) => {
        const route = event.urlAfterRedirects.split('/')[1];
        this.index = this.drawings.findIndex(drawing => drawing.id === route);
      });
  }

  ngOnDestroy(): void {
    this.isDestroyed$.next(true);
  }

  onDrawingChange(drawing: Drawing): void {
    const index = this.drawings.findIndex(d => d.id === drawing.id);
    this.appStore.drawings = this.drawings.map((d, i) => i === index ? drawing : d);
    this.drawingService.saveDrawing(drawing);
  }

  onIndexChange(index: number): void {
    this.router.navigate([this.drawings[index].id]);
  }

  onAdd(): void {
    const newDrawing = this.drawingService.createDrawing();
    this.appStore.drawings = [newDrawing, ...this.drawings];
    this.drawingService.saveDrawing(newDrawing);
    this.router.navigate([newDrawing.id]);
  }

  onRemove(drawing: Drawing): void {
    const index = this.drawings.findIndex(d => d.id === drawing.id);
    this.appStore.drawings = this.drawings.filter(d => d.id !== drawing.id);
    this.drawingService.removeDrawing(drawing);

    if (this.drawings.length === 0) {
      const newDrawing = this.drawingService.createDrawing();
      this.appStore.drawings = [newDrawing, ...this.drawings];
      this.router.navigate([newDrawing.id]);
    } else {
      this.router.navigate([this.drawings[index - 1].id]);
    }

  }

}
