import { Pipe, PipeTransform } from '@angular/core';
import { Object } from '../classes/path.class';

@Pipe({
  name: 'viewbox',
  pure: true,
  standalone: true
})
export class ViewboxPipe implements PipeTransform {

  transform(path: Object): unknown {
    return `${path.x} ${path.y} ${path.width} ${path.height}`;
  }

}
