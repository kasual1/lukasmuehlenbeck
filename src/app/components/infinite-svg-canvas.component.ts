import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  NgZone,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { Path } from '../classes/path.class';
import { CommonModule } from '@angular/common';
import { TransformationMatrixPipe } from '../pipes/transformation-matrix.pipe';
import { ViewboxPipe } from '../pipes/viewbox.pipe';
import { Drawing } from '../models/drawing.model';

@Component({
  selector: 'app-infinite-svg-canvas',
  standalone: true,
  imports: [CommonModule, TransformationMatrixPipe, ViewboxPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `

    @if(isDebugPanelVisible){
    <div class="debug-panel">
      <div>translateX: {{ translateX }}</div>
      <div>translateY: {{ translateY }}</div>
      <div>scale: {{ scale }}</div>
      <div>cursorX: {{ cursorX }}</div>
      <div>cursorY: {{ cursorY }}</div>
      <div>paths: {{ visiblePaths.length }}</div>
    </div>
    }

    <div class="origin" #origin>
      @for(path of drawing.paths; track path.id){
      <svg
        xmlns="http://www.w3.org/2000/svg"
        [id]="path.id"
        [attr.height]="path.height"
        [attr.width]="path.width"
        [style.display]="path.visible ? 'block' : 'none'"
        [style.left.px]="0"
        [style.top.px]="0"
        [style.position]="'absolute'"
        [style.transform]="path | transformationMatrix"
        [attr.viewBox]="path | viewbox"
      >
        <path
          [attr.d]="path.d"
          [attr.fill]="path.fill"
          [attr.stroke]="path.stroke"
          [style.overflow]="'visible'"
        />
      </svg>
      } @if(currentPath){
      <svg
        xmlns="http://www.w3.org/2000/svg"
        [attr.height]="currentPath.height"
        [attr.width]="currentPath.width"
        [style.left.px]="0"
        [style.top.px]="0"
        [style.position]="'absolute'"
        [style.transform]="currentPath | transformationMatrix"
        [attr.viewBox]="currentPath | viewbox"
      >
        <path
          [attr.d]="currentPath.d"
          [attr.fill]="currentPath.fill"
          [attr.stroke]="currentPath.stroke"
        />
      </svg>
      }
    </div>
  `,
  styles: `
  :host{
    height: 100vh;
    width: 100vw;
    overflow: hidden;
  }

  .debug-panel{
    position: fixed;
    top: 0;
    right: 0;
  }

  .origin{
    position: relative;
    top: 0;
    left: 0;
    height: 0;
    width: 0;
    overflow: visible;
    -webkit-transform-origin: top left;
    -moz-transform-origin: top left;
    transform-origin: top left;
  }

  svg {
    -webkit-transform-origin: top left;
    -moz-transform-origin: top left;
    transform-origin: top left;
    overflow: visible;
  }
  `,
})
export class InfiniteSvgCanvasComponent implements OnInit, AfterViewInit {
  @ViewChild('origin')
  origin!: ElementRef;

  @Input()
  drawing!: Drawing;

  @Input()
  isDebugPanelVisible: boolean = true;

  @Output()
  scaleChange = new EventEmitter<number>();

  @Output()
  drawingChange = new EventEmitter<Drawing>();

  isDragging: boolean = false;

  isDrawing: boolean = false;

  startX: number = 0;

  startY: number = 0;

  cursorX: number = 0;

  cursorY: number = 0;

  translateX: number = 0;

  translateY: number = 0;

  scale: number = 0.0001;

  scaleStep: number = 0.05;

  scaleMax: number = 1000;

  scaleMin: number = 0.0001;

  currentPathPoints: number[][] = [];

  currentPath?: Path;

  currentTouchEventLength: number = 0;

  initialTouchDistance: number | null = null;

  rerender: boolean = false;

  get visiblePaths() {
    return this.drawing.paths.filter((path) => path.visible);
  }

  constructor(
    private host: ElementRef,
    private ngZone: NgZone,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.ngZone.runOutsideAngular(() => {
      this.startAnimationLoop();
    });
  }

  ngAfterViewInit(): void {
    this.host.nativeElement.addEventListener(
      'mousedown',
      (event: MouseEvent) => {
        event.preventDefault();
        this.onMouseDown(event);
      },
      { passive: false }
    );

    this.host.nativeElement.addEventListener(
      'mousemove',
      (event: MouseEvent) => {
        event.preventDefault();
        this.onMouseMove(event);
      },
      { passive: false }
    );

    this.host.nativeElement.addEventListener(
      'mouseup',
      (event: MouseEvent) => {
        event.preventDefault();
        this.onMouseUp(event);
      },
      { passive: false }
    );

    this.host.nativeElement.addEventListener(
      'wheel',
      (event: WheelEvent) => {
        event.preventDefault();
        this.onMouseWheel(event);
      },
      { passive: false }
    );

    this.host.nativeElement.addEventListener(
      'touchstart',
      (event: TouchEvent) => {
        event.preventDefault();
        this.onTouchStart(event);
      },
      { passive: false }
    );

    this.host.nativeElement.addEventListener(
      'touchmove',
      (event: TouchEvent) => {
        event.preventDefault();
        this.onTouchMove(event);
      },
      { passive: false }
    );

    this.host.nativeElement.addEventListener(
      'touchend',
      (event: TouchEvent) => {
        event.preventDefault();
        this.onTouchEnd(event);
      },
      { passive: false }
    );

    this.fitPathsToViewport();
  }

  @HostListener('contextmenu', ['$event'])
  onContextMenu(event: MouseEvent) {
    event.preventDefault();
  }

  @HostListener('window:orientationchange', ['$event'])
  onOrientationChange(event: Event) {
    setTimeout(() => {
      this.fitPathsToViewport();
    }, 100);
  }

  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Control') {
      this.fitPathsToViewport();
    }

    if (event.key === 's') {
      this.savePathsToLocalStorage();
    }

    if (event.key === 'Escape') {
      this.clearLocalStorage();
      this.drawing.paths = [];
      this.rerender = true;
    }
  }

  onMouseDown(event: MouseEvent) {
    if (event.button === 2) {
      this.isDragging = true;
      this.startX = event.clientX;
      this.startY = event.clientY;
    }

    if (event.button === 0) {
      this.isDrawing = true;
      const x = event.clientX;
      const y = event.clientY;

      this.currentPathPoints.push([x, y]);
      this.currentPath = new Path({
        points: this.currentPathPoints,
        translateX: -this.translateX,
        translateY: -this.translateY,
        scale: this.scale,
      });
    }
  }

  onMouseMove(event: MouseEvent) {
    if (this.isDragging) {
      this.translateX -= this.startX - event.clientX;
      this.translateY -= this.startY - event.clientY;
      this.startX = event.clientX;
      this.startY = event.clientY;
      this.rerender = true;
    }

    if (this.isDrawing) {
      const x = event.clientX;
      const y = event.clientY;
      this.currentPathPoints.push([x, y]);
      this.currentPath = new Path({
        points: this.currentPathPoints,
        translateX: -this.translateX,
        translateY: -this.translateY,
        scale: this.scale,
      });
      this.rerender = true;
    }
  }

  onMouseUp(event: MouseEvent) {
    if (this.isDragging) {
      this.isDragging = false;
      this.rerender = true;
    }

    if (event.button === 0) {
      this.isDrawing = false;

      if (this.currentPath) {
        this.drawing.paths.push(this.currentPath);
      }

      this.currentPath = undefined;
      this.currentPathPoints = [];


      this.rerender = true;
      this.drawingChange.emit(this.drawing);
    }
  }

  onMouseWheel(event: WheelEvent) {
    event.preventDefault();

    const rect = this.host.nativeElement.getBoundingClientRect();
    this.cursorX = event.clientX - rect.left;
    this.cursorY = event.clientY - rect.top;

    const delta =
      event.deltaY > 0
        ? -this.scaleStep * this.scale
        : this.scaleStep * this.scale;
    const newScale = this.getUpdatedScale(this.scale + delta);

    const scaleRatio = newScale / this.scale;
    const translateXAdjustment =
      (this.cursorX - this.translateX) * (scaleRatio - 1);
    const translateYAdjustment =
      (this.cursorY - this.translateY) * (scaleRatio - 1);

    this.scale = newScale;

    this.translateX -= translateXAdjustment;
    this.translateY -= translateYAdjustment;

    this.rerender = true;
  }

  onTouchStart(event: TouchEvent) {
    event.preventDefault();

    this.currentTouchEventLength = event.touches.length;

    if (this.currentTouchEventLength === 1) {

      const x = Math.round(event.touches[0].clientX);
      const y = Math.round(event.touches[0].clientY);

      this.currentPathPoints.push([x, y]);
      this.currentPath = new Path({
        points: this.currentPathPoints,
        translateX: -this.translateX,
        translateY: -this.translateY,
        scale: this.scale,
      });
    }

    if (this.currentTouchEventLength === 2) {

      this.currentPathPoints = [];
      this.currentPath = undefined;

      this.initialTouchDistance = Math.sqrt(
        Math.pow(event.touches[0].clientX - event.touches[1].clientX, 2) +
        Math.pow(event.touches[0].clientY - event.touches[1].clientY, 2)
      );

      this.startX = (event.touches[0].clientX + event.touches[1].clientX) / 2;
      this.startY = (event.touches[0].clientY + event.touches[1].clientY) / 2;
    }

  }

  onTouchMove(event: TouchEvent) {
    event.preventDefault();

    if (this.currentTouchEventLength === 1) {

      const x = Math.round(event.touches[0].clientX);
      const y = Math.round(event.touches[0].clientY);
      this.currentPathPoints.push([x, y]);
      this.currentPath = new Path({
        points: this.currentPathPoints,
        translateX: -this.translateX,
        translateY: -this.translateY,
        scale: this.scale,
      });
      this.rerender = true;
    }

    if (this.currentTouchEventLength === 2) {

      const currentTouchDistance = Math.sqrt(
        Math.pow(event.touches[0].clientX - event.touches[1].clientX, 2) +
        Math.pow(event.touches[0].clientY - event.touches[1].clientY, 2)
      );

      const midpointX =
        (event.touches[0].clientX + event.touches[1].clientX) / 2;
      const midpointY =
        (event.touches[0].clientY + event.touches[1].clientY) / 2;

      const scaleRatio = currentTouchDistance / this.initialTouchDistance!;
      const newScale = this.scale * scaleRatio;

      if (newScale > this.scaleMax || newScale < this.scaleMin) {
        this.translateX += midpointX - this.startX;
        this.translateY += midpointY - this.startY;
      } else {
        const translateXAdjustment =
          (midpointX - this.translateX) * (scaleRatio - 1);
        const translateYAdjustment =
          (midpointY - this.translateY) * (scaleRatio - 1);

        this.translateX += midpointX - this.startX - translateXAdjustment;
        this.translateY += midpointY - this.startY - translateYAdjustment;
        this.scale = newScale;
        this.initialTouchDistance = currentTouchDistance;
      }

      this.startX = midpointX;
      this.startY = midpointY;


      this.rerender = true;
    }
  }

  onTouchEnd(event: TouchEvent) {
    event.preventDefault();

    this.currentTouchEventLength = 0;

    this.rerender = true;

    if (this.currentPath) {
      this.drawing.paths.push(this.currentPath);
    }

    this.currentPath = undefined;
    this.currentPathPoints = [];

    const smallChange = 0.00001; // Adjust the value as needed
    this.simulateTwoFingerTouchMove(smallChange);

    this.rerender = true;
    this.drawingChange.emit(this.drawing);
  }

  private simulateTwoFingerTouchMove(smallChange: number) {
    // Apply a small change in scale
    this.scale -= smallChange;
  
    // Manually trigger the touch move event
    const touchMoveEvent = new TouchEvent('touchmove', {
      touches: [
        new Touch({
          identifier: 1,
          target: this.host.nativeElement,
          clientX: 0,
          clientY: 0,
        }),
        new Touch({
          identifier: 2,
          target: this.host.nativeElement,
          clientX: 0,
          clientY: 0,
        }),
      ],
      changedTouches: [
        new Touch({
          identifier: 1,
          target: this.host.nativeElement,
          clientX: 0,
          clientY: 0,
        }),
        new Touch({
          identifier: 2,
          target: this.host.nativeElement,
          clientX: 0,
          clientY: 0,
        }),
      ],
      bubbles: true,
      cancelable: true,
    });
  
    this.elementRef.nativeElement.dispatchEvent(touchMoveEvent);
  }

  private startAnimationLoop() {
    const loop = () => {
      if (this.rerender) {
        this.updateObjectsInViewport();
        this.updateTransform();
        this.cdr.detectChanges();
        this.rerender = false;
      }

      requestAnimationFrame(loop);
    };

    requestAnimationFrame(loop);
  }

  private getUpdatedScale(scale: number): number {
    return Math.min(this.scaleMax, Math.max(this.scaleMin, scale));
  }

  private updateObjectsInViewport() {

    const padding = 25; 

    this.drawing.paths.forEach((path) => {
      path.visible = path.isInViewport(
        {
          x: (-this.translateX - padding) / this.scale,
          y: (-this.translateY - padding) / this.scale,
          width: (window.innerWidth + 2 * padding) / this.scale,
          height: (window.innerHeight + 2 * padding) / this.scale,
        },
        this.scale
      );
    });
  }

  private updateTransform() {
    this.scaleChange.emit(this.scale);
    this.origin.nativeElement.style.transform = `matrix(${this.scale}, 0, 0, ${this.scale}, ${this.translateX}, ${this.translateY})`;
  }

  private fitPathsToViewport(padding: number = 30) {
    if (this.drawing.paths.length === 0) {
      return;
    }

    let minX = Infinity,
      minY = Infinity,
      maxX = -Infinity,
      maxY = -Infinity;
    this.drawing.paths.forEach((path) => {
      const bbox = path.boundingBox;
      minX = Math.min(minX, bbox.x);
      minY = Math.min(minY, bbox.y);
      maxX = Math.max(maxX, bbox.x + bbox.width);
      maxY = Math.max(maxY, bbox.y + bbox.height);
    });

    const bboxWidth = maxX - minX;
    const bboxHeight = maxY - minY;

    const paddingX = bboxWidth * (padding / 100);
    const paddingY = bboxHeight * (padding / 100);

    minX -= paddingX;
    minY -= paddingY;
    maxX += paddingX;
    maxY += paddingY;

    const paddedBboxWidth = maxX - minX;
    const paddedBboxHeight = maxY - minY;

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    const scaleX = viewportWidth / paddedBboxWidth;
    const scaleY = viewportHeight / paddedBboxHeight;
    this.scale = this.getUpdatedScale(Math.min(scaleX, scaleY));

    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;
    this.translateX = viewportWidth / 2 - centerX * this.scale;
    this.translateY = viewportHeight / 2 - centerY * this.scale;

    this.rerender = true;
  }

  private savePathsToLocalStorage() {
    const serializedPaths = this.drawing.paths.map((path) => path.toJSON());
    const json = JSON.stringify(serializedPaths);

    localStorage.setItem('paths', json);
  }

  private clearLocalStorage() {
    localStorage.removeItem('paths');
  }
}