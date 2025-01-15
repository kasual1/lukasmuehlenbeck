import { Pipe, PipeTransform } from '@angular/core';
import { ObjectBase } from '../classes/object-base.class';

@Pipe({
  name: 'transformationMatrix',
  pure: true,
  standalone: true
})
export class TransformationMatrixPipe implements PipeTransform {

  transform(path: ObjectBase): unknown {
    return path.transformationMatrix;
  }

}
