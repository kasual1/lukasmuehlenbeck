import { Component, OnDestroy, OnInit } from '@angular/core';
import { InfiniteSvgCanvasComponent } from "./infinite-svg-canvas.component";
import { ActivatedRoute } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { Drawing } from '../models/drawing.model';
import { AppStore } from '../app.store';

@Component({
  selector: 'app-drawing',
  standalone: true,
  imports: [InfiniteSvgCanvasComponent],
  template: `
    @if(drawing){
      <app-infinite-svg-canvas [drawing]="drawing"></app-infinite-svg-canvas>
    }
  `,
  styles: ``
})
export class DrawingComponent implements OnInit, OnDestroy {

  private isDestroyed$ = new Subject<boolean>();

  drawing: Drawing | undefined;

  constructor(
    private route: ActivatedRoute,
    private appStore: AppStore
  ) { }

  ngOnInit(): void {
    this.route.params.pipe(takeUntil(this.isDestroyed$)).subscribe((data) => this.initializeDrawing(data));
  }

  ngOnDestroy(): void {
    this.isDestroyed$.next(true);
  }

  private initializeDrawing(data: any): void {
    const drawing = this.appStore.drawings.find((d) => d.id === data['id']);
    if (drawing) {
      this.drawing = drawing;
    } else {
      this.drawing = {
        id: '1',
        paths: []
      }
    }
  }


}
