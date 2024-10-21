import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InfiniteSvgCanvasComponent } from './infinite-svg-canvas.component';
import { Drawing } from '../models/drawing.model';

@Component({
  selector: 'app-carousel',
  standalone: true,
  imports: [CommonModule, InfiniteSvgCanvasComponent],
  template: `
    <div class="button-group">

    <div class="carousel-container">
      <div
        class="carousel-slides"
        [style.transform]="transform"
        [style.flex-direction]="flexDirection"
      >
        @for (drawing of drawings; track drawing; let index = $index){
        <div class="carousel-slide">
          <app-infinite-svg-canvas
            [drawing]="drawing"
            (drawingChange)="onDrawingChange($event)"
            (scaleChange)="onScaleChange($event)"
          ></app-infinite-svg-canvas>
        </div>
        }
      </div>

      @if(index > 0){
      <div
        class="button-backwards"
        [style.opacity]="controls.opacity"
        [style.pointer-events]="controls.pointerEvents"
        (click)="navigateToSlide(index - 1)"
      >
        <svg height="66" width="48" viewBox="17 317 86 69">
          <path
            d="M49.08,322.54 Q48.03,324.89 46.58,326.53 T44.32,330.02 42.24,333.76 39.17,337.81 36.11,342.26 33.63,346.34 30.53,350.61 27.17,355.64 24.78,355.75 25.61,354.68 30.14,357.59 35.02,360.45 39.54,363.26 43.92,365.71 47.81,367.66 52.46,369.94 57.80,372.96 61.67,374.39 63.60,374.54 64.89,375.61 65.77,377.03 66.15,378.65 65.99,380.32 65.31,381.84 64.18,383.07 62.71,383.87 61.07,384.16 59.42,383.92 57.93,383.15 56.76,381.95 56.04,380.45 55.84,378.79 56.18,377.15 57.02,375.71 58.28,374.61 59.82,373.97 61.49,373.86 63.11,374.29 64.50,375.20 65.53,376.52 66.08,378.10 66.11,379.77 65.59,381.36 64.60,382.70 63.23,383.66 61.62,384.13 59.96,384.06 59.13,383.89 57.55,383.34 54.17,381.84 49.73,379.61 44.17,377.08 39.24,374.82 34.91,372.46 30.70,370.10 26.76,367.62 22.87,365.18 19.51,362.34 17.82,356.96 19.09,351.66 22.10,347.88 24.81,343.77 27.67,339.00 31.16,334.55 34.15,330.71 37.13,327.09 40.29,323.61 42.30,320.58 43.15,319.11 43.68,318.49 44.35,318.01 45.12,317.70 45.93,317.58 46.75,317.67 47.53,317.94 48.21,318.40 48.77,319.00 49.17,319.73 49.38,320.52 49.40,321.35 49.22,322.15 Z"
            fill="black"
            stroke="black"
          ></path>

          <path
            d="M41.42,349.51 Q44.85,348.85 47.98,348.50 T53.80,347.27 58.90,346.12 63.54,345.76 68.19,345.59 72.85,344.96 77.57,344.32 82.63,344.20 87.20,344.11 91.28,344.03 95.67,343.97 98.81,344.08 100.34,344.59 101.62,345.57 102.53,346.91 102.96,348.46 102.87,350.07 102.27,351.57 101.23,352.80 99.85,353.63 98.27,353.98 96.67,353.80 95.20,353.13 94.03,352.02 93.27,350.59 93.01,349.00 93.28,347.41 94.03,345.98 95.20,344.87 96.67,344.20 98.27,344.02 99.85,344.37 101.23,345.20 102.27,346.43 102.87,347.93 102.96,349.54 102.52,351.09 101.62,352.43 100.33,353.41 98.81,353.92 98.00,354.05 95.67,354.03 91.28,353.97 87.20,353.89 82.63,353.80 77.82,353.28 73.08,353.64 68.21,354.42 63.74,354.31 59.30,354.37 54.08,355.20 48.64,355.95 44.31,356.25 42.16,356.51 41.31,356.45 40.51,356.18 39.79,355.73 39.20,355.12 38.77,354.39 38.53,353.58 38.50,352.73 38.66,351.90 39.02,351.13 39.56,350.48 40.23,349.96 41.01,349.63 Z"
            fill="black"
            stroke="black"
          ></path>
        </svg>
      </div>
      } @if(index < drawings.length - 1){
      <div
        class="button-forwards"
        [style.opacity]="controls.opacity"
        [style.pointer-events]="controls.pointerEvents"
        (click)="navigateToSlide(index + 1)"
      >
        <svg height="71" width="48" viewBox="41 324 81 72">
          <path
            d="M90.52,324.96 Q92.94,326.05 94.36,327.77 T97.39,330.91 101.38,334.46 105.25,338.43 108.33,342.42 111.63,347.26 114.96,351.90 118.07,355.26 120.27,358.97 121.54,363.30 121.41,368.07 119.32,372.71 115.85,376.55 111.98,379.91 108.00,383.10 103.82,386.75 99.74,390.15 95.61,393.33 93.07,394.18 92.11,394.08 90.91,395.23 89.40,395.94 87.75,396.13 86.13,395.78 84.70,394.93 83.62,393.67 82.99,392.13 82.89,390.47 83.33,388.87 84.25,387.49 85.57,386.48 87.14,385.94 88.80,385.93 90.38,386.45 91.71,387.45 92.65,388.82 93.10,390.42 93.02,392.08 92.42,393.62 91.35,394.89 89.93,395.76 88.31,396.13 86.65,395.96 85.14,395.27 83.93,394.13 83.14,392.67 82.86,391.03 83.12,389.39 83.39,388.59 86.92,386.94 91.91,383.90 95.47,380.85 99.61,377.49 103.76,373.80 107.55,370.15 110.91,367.01 111.61,363.49 109.37,359.66 106.77,355.33 103.72,350.56 100.65,346.45 97.37,342.37 94.10,338.27 91.19,334.32 88.57,331.65 87.14,330.82 86.52,330.29 86.04,329.63 85.74,328.87 85.62,328.07 85.70,327.26 85.98,326.49 86.43,325.81 87.03,325.26 87.74,324.86 88.53,324.65 89.34,324.64 90.14,324.82 Z"
            fill="black"
            stroke="black"
          ></path>
          <path
            d="M45.00,358.47 Q49.02,358.41 51.06,358.33 T55.83,358.13 61.53,357.96 66.52,357.84 70.84,357.69 75.61,357.05 80.46,356.40 85.30,355.79 89.88,355.20 92.76,355.25 94.24,355.74 95.48,356.68 96.36,357.97 96.78,359.46 96.70,361.02 96.13,362.46 95.13,363.65 93.79,364.46 92.28,364.80 90.73,364.64 89.32,363.99 88.18,362.92 87.45,361.55 87.19,360.02 87.44,358.48 88.16,357.10 89.29,356.03 90.70,355.37 92.24,355.20 93.76,355.53 95.10,356.33 96.11,357.51 96.69,358.95 96.78,360.50 96.37,362.00 95.50,363.29 94.27,364.24 92.79,364.74 92.02,364.87 90.64,364.58 86.05,364.98 80.08,365.65 75.22,366.00 70.84,366.31 66.52,366.16 61.53,366.04 55.83,365.87 51.06,365.67 47.01,365.56 44.58,365.47 43.76,365.27 43.01,364.88 42.38,364.32 41.90,363.63 41.60,362.84 41.50,362.00 41.60,361.16 41.90,360.37 42.38,359.68 43.01,359.12 43.76,358.73 44.58,358.53 Z"
            fill="black"
            stroke="black"
          ></path>
        </svg>
      </div>
      }
    </div>
  `,
  styles: [
    `
      .carousel-container {
        position: relative;
        overflow: hidden;
        width: 100%;
        height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .carousel-slides {
        display: flex;
        transition: transform 0.2s ease-in-out;
        width: 100%;
        height: 100%;
      }

      .carousel-slide {
        min-width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      @media (min-width: 768px) {
        .button-forwards {
          position: fixed;
          right: 0;
          top: calc(50% - 68px);
          transform: translateX(-40px);
          cursor: pointer;
          outline: none;
          -webkit-tap-highlight-color: transparent;
          padding: 10px;
          transition: opacity 0.3s ease-out;
        }

        .button-backwards {
          position: fixed;
          left: 0;
          top: calc(50% - 68px);
          transform: translateX(40px);
          cursor: pointer;
          outline: none;
          -webkit-tap-highlight-color: transparent;
          padding: 10px;
          transition: opacity 0.3s ease-out;
        }
      }

      @media (max-width: 768px) {
        .button-forwards {
          position: fixed;
          bottom: 0;
          left: calc(50% - 68px / 2);
          top: auto;
          transform: rotate(90deg) translateX(-40px);
          transform-origin: center;
          padding: 10px;
          transition: opacity 0.3s ease-out;
          outline: none;
          -webkit-tap-highlight-color: transparent;
        }

        .button-backwards {
          position: fixed;
          top: 0;
          left: calc(50% - 68px / 2);
          transform: rotate(90deg) translateX(40px);
          transform-origin: center;
          padding: 10px;
          transition: opacity 0.3s ease-out;
          outline: none;
          -webkit-tap-highlight-color: transparent;
        }
      }
    `,
  ],
})
export class DrawingCarouselComponent implements OnChanges {
  @Input()
  drawings: Drawing[] = [];

  @Input()
  index: number = 0;

  @Output()
  indexChange = new EventEmitter<number>();

  @Output()
  drawingChange = new EventEmitter<Drawing>();

  controls = {
    opacity: 1,
    pointerEvents: 'auto',
  };

  get transform() {
    return this.isMobile
      ? `translateY(-${this.index * 100}%)`
      : `translateX(-${this.index * 100}%)`;
  }

  get flexDirection() {
    return this.isMobile ? 'column' : 'row';
  }

  get isMobile() {
    return window.innerWidth < 768;
  }

  constructor() { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['index']) {
      this.indexChange.emit(this.index);
    }
  }

  navigateToSlide(index: number) {
    if (index >= 0 && index < this.drawings.length) {
      this.index = index;
      this.indexChange.emit(this.index);
    }
  }

  onDrawingChange(drawing: Drawing): void {
    this.drawingChange.emit(drawing);
  }

  onScaleChange(scale: number | undefined): void {
    if (scale !== undefined) {
      if (scale < 0.8 || scale > 1.2) {
        this.controls.opacity = 0;
        this.controls.pointerEvents = 'none';
      } else {
        this.controls.opacity = 1;
        this.controls.pointerEvents = 'auto';
      }
    }
  }
}
