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
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { TransformationMatrixPipe } from '../pipes/transformation-matrix.pipe';
import { ViewboxPipe } from '../pipes/viewbox.pipe';
import { Drawing } from '../models/drawing.model';
import { Path } from '../classes/path.class';
import { InstanceofPipe } from '../pipes/instanceof.pipe';
import { AsPipe } from '../pipes/as.pipe';
import { Text } from '../classes/text.class';
import { ObjectBase } from '../classes/object-base.class';

@Component({
  selector: 'app-infinite-svg-canvas',
  standalone: true,
  imports: [
    CommonModule,
    TransformationMatrixPipe,
    ViewboxPipe,
    InstanceofPipe,
    AsPipe,
  ],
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
      @for(object of drawing.objects; track object.id){ @if(object | instanceof:
      PathClass){ @let path = object | as: PathClass;

      <svg
        xmlns="http://www.w3.org/2000/svg"
        class="path"
        [id]="path.id"
        [style.height]="path.height"
        [style.width]="path.width"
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
        />
      </svg>

      } @if(object | instanceof: TextClass){ @let text = object | as: TextClass;

      <div
        class="text"
        [id]="text.id"
        [style.fontSize]="'1.5rem'"
        [style.height]="text.height + 'px'"
        [style.width]="text.width + 'px'"
        [style.display]="'flex'"
        [style.justifyContent]="'center'"
        [style.alignItems]="'center'"
        [style.left.px]="0"
        [style.top.px]="0"
        [style.position]="'absolute'"
        [style.color]="'black'"
        [style.backgroundColor]="'white'"
        [style.cursor]="'default'"
        [style.transform]="text | transformationMatrix"
      >
        {{ text.value }}
        <svg width="150px" height="1" style="margin-bottom: -1rem;">
          <line
            x1="5"
            y1="0"
            x2="100%"
            y2="0"
            style="stroke:black;stroke-width:0.5rem"
          />
        </svg>
      </div>
      } } @if(currentPath){
      <svg
        xmlns="http://www.w3.org/2000/svg"
        class="path"
        [style.height]="currentPath.height"
        [style.width]="currentPath.width"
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
    position: relative;
    height: 100vh;
    width: 100vw;
    overflow: hidden;
  }

  .debug-panel{
    position: absolute;
    top: 0;
    right: 0;
  }

  .origin{
    transition: transform 10ms;
    position: relative;
    top: 0;
    left: 0;
    height: 0;
    width: 0;
    -webkit-transform-origin: center;
    -moz-transform-origin: center;
    transform-origin: center;
    overflow: visible;
  }

  .path {
    -webkit-transform-origin: top left;
    -moz-transform-origin: top left;
    transform-origin: top left;
    overflow: visible;
  }

  .text{
    -webkit-transform-origin: center;
    -moz-transform-origin: center;
    transform-origin: center;
    overflow: visible;
    opacity: 0; /* Start with opacity 0 */
    animation: fadeIn 0.25s ease-in forwards;
    -webkit-animation: fadeIn 0.25s ease-in forwards;
    -moz-animation: fadeIn 0.25s ease-in forwards;
    -o-animation: fadeIn 0.25s ease-in forwards;
    animation: fadeIn 0.25s ease-in forwards;
  }

    /* Keyframe animation for fade-in effect with vendor prefixes */
  @-webkit-keyframes fadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  @-moz-keyframes fadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  @-o-keyframes fadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
  `,
})
export class InfiniteSvgCanvasComponent
  implements OnInit, OnChanges, AfterViewInit
{
  @ViewChild('origin')
  origin!: ElementRef;

  @Input()
  drawing!: Drawing;

  @Input()
  isDebugPanelVisible: boolean = false;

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

  PathClass = Path;

  TextClass = Text;

  get visiblePaths() {
    return this.drawing.objects.filter((path) => path.visible);
  }

  constructor(
    private host: ElementRef,
    private ngZone: NgZone,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['drawing']) {
      this.translateX = this.drawing.translateX;
      this.translateY = this.drawing.translateY;
      this.rerender = true;

      this.drawing.objects.forEach((object) => {
        if (object instanceof Text) {
          this.centerViewportAroundObject(object);
        }
      });
    }
  }

  centerViewportAroundObject(object: ObjectBase) {
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    const objectCenterX = object.translateX + object.width / 2;
    const objectCenterY = object.translateY + object.height / 2;

    this.translateX = viewportWidth / 2 - objectCenterX + object.width / 2;
    this.translateY = viewportHeight / 2 - objectCenterY + object.height / 2;

    this.rerender = true;
  }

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
  }

  @HostListener('contextmenu', ['$event'])
  onContextMenu(event: MouseEvent) {
    event.preventDefault();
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
        this.drawing.objects.push(this.currentPath);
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
      this.drawing.objects.push(this.currentPath);
    }

    this.currentPath = undefined;
    this.currentPathPoints = [];

    this.rerender = true;
    this.drawingChange.emit(this.drawing);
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

    this.drawing.objects.forEach((path) => {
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

    // Force trigger reflow to fix iOS rendering issues
    this.origin.nativeElement.style.transform = 'none';
    this.origin.nativeElement.offsetHeight;

    this.origin.nativeElement.style.transform = `matrix(${this.scale}, 0, 0, ${this.scale}, ${this.translateX}, ${this.translateY})`;
  }
}
