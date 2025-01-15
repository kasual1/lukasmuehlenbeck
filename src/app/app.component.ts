import { Component, OnDestroy, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Subject } from 'rxjs';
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
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    const textObject = this.drawing.objects[0];
    textObject.width = viewportWidth * 0.8; // 80% of the viewport width
    textObject.height = viewportHeight * 0.2; // 20% of the viewport height

    textObject.translateX = (viewportWidth - textObject.width) / 2;
    textObject.translateY = (viewportHeight - textObject.height) / 2;
    
    const text = new Text({
      value: 'Sign here ____________.',
      scale: 0.0001,
      translateX: 0,
      translateY: 0,
      width: 200,
      height: 200,
     });

    this.drawing = {
      ...this.drawing,
      objects: [
        
      ]
    }
  }

  ngOnDestroy(): void {
    this.isDestroyed$.next(true);
  }

  private centerTextObject(): void {
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    const textObject = this.drawing.objects[0];
    textObject.width = viewportWidth * 0.8; // 80% of the viewport width
    textObject.height = viewportHeight * 0.2; // 20% of the viewport height

    textObject.translateX = (viewportWidth - textObject.width) / 2;
    textObject.translateY = (viewportHeight - textObject.height) / 2;
  }
}
