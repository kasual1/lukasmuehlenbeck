import { Component, signal } from '@angular/core';
import { InfiniteSvgCanvasComponent } from '../components/infinite-svg-canvas.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [InfiniteSvgCanvasComponent],
  template: `<app-infinite-svg-canvas></app-infinite-svg-canvas>`,
  styles: [
    `

    `,
  ],
})
export default class HomeComponent {
  count = signal(0);

  increment() {
    this.count.update((count) => count + 1);
  }
}
