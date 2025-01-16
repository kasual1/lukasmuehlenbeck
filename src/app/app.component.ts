import { AfterViewInit, Component, HostListener, OnDestroy } from '@angular/core';
import { RouterModule } from '@angular/router';
import { debounceTime, fromEvent, Subject, takeUntil } from 'rxjs';
import { Drawing } from './models/drawing.model';
import { CommonModule } from '@angular/common';
import { InfiniteSvgCanvasComponent } from './components/infinite-svg-canvas.component';
import { LayoutModule } from '@angular/cdk/layout';
import { Text } from './classes/text.class';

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
    <app-infinite-svg-canvas
      [drawing]="drawing"
      [style.display]="'block'"
      [style.height]="'100%'"
      [style.width]="'100%'"
    ></app-infinite-svg-canvas>
  `,
  styles: ``,
})
export class AppComponent implements OnDestroy, AfterViewInit {
  isDestroyed$ = new Subject<boolean>();

  drawing: Drawing = {
    id: 'unsigned',
    releaseDate: new Date('2024-11-01T11:01:30.725Z'),
    objects: [
      new Text({
        value: 'Sign here',
        scale: 0.0001,
        translateX: 0,
        translateY: 0,
        width: 300,
        height: 30,
      }),
    ],
    translateX: 0,
    translateY: 0,
  };

  ngAfterViewInit(): void {
    fromEvent(window, 'resize')
      .pipe(
        takeUntil(this.isDestroyed$),
        debounceTime(200),
      )
      .subscribe(() => this.onWindowResize());
  }

  ngOnDestroy(): void {
    this.isDestroyed$.next(true);
  }

  onWindowResize(): void {
    setTimeout(() => {
      this.drawing = {...this.drawing};
      console.log('Window resized');
    }, 150);
  }
}
