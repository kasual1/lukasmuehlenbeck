import { Component, OnDestroy, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Subject } from 'rxjs';
import { Drawing } from './models/drawing.model';
import { CommonModule } from '@angular/common';
import { InfiniteSvgCanvasComponent } from './components/infinite-svg-canvas.component';
import { LayoutModule } from '@angular/cdk/layout';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterModule,
    CommonModule,
    InfiniteSvgCanvasComponent,
    LayoutModule,
  ],
  template: `
      <app-infinite-svg-canvas [drawing]="drawing" [style.display]="'block'" [style.height]="'100%'" [style.width]="'100%'"></app-infinite-svg-canvas>
      `,
  styles: ``
})
export class AppComponent implements OnInit, OnDestroy {
  isDestroyed$ = new Subject<boolean>();

  drawing: Drawing = {
    id: 'unsigned',
    releaseDate: new Date('2024-11-01T11:01:30.725Z'),
    objects: [],
    translateX: 0,
    translateY: 0,
  }

  constructor(
  ) { }

  ngOnInit(): void {
  }

  ngOnDestroy(): void {
    this.isDestroyed$.next(true);
  }
}
