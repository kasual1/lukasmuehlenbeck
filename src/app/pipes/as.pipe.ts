import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'as', pure: true, standalone: true })
export class AsPipe implements PipeTransform {
  transform(value: any, targetType: any): any {
    return value;
  }
}