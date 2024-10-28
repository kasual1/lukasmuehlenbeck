import { Pipe, PipeTransform } from '@angular/core';
import { Path } from '../classes/path.class';

@Pipe({
  name: 'transformationMatrix',
  pure: true,
  standalone: true
})
export class TransformationMatrixPipe implements PipeTransform {

  transform(path: Path): unknown {
    return path.transformationMatrix;
  }

}
