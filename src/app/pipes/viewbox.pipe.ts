import { Pipe, PipeTransform } from '@angular/core';
import { Path } from '../classes/path.class';

@Pipe({
  name: 'viewbox',
  pure: true,
  standalone: true
})
export class ViewboxPipe implements PipeTransform {

  transform(path: Path): unknown {
    return `${path.x} ${path.y} ${path.width} ${path.height}`;
  }

}
