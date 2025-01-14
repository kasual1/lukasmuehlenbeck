import { Pipe, PipeTransform } from '@angular/core';
import { Object } from '../classes/path.class';

@Pipe({
  name: 'transformationMatrix',
  pure: true,
  standalone: true
})
export class TransformationMatrixPipe implements PipeTransform {

  transform(path: Object): unknown {
    return path.transformationMatrix;
  }

}
