import { Pipe, PipeTransform } from '@angular/core';

/**
 * Tronque un texte long à un nombre maximal de caractères en conservant la lisibilité.
 */
@Pipe({
  name: 'truncate',
  standalone: true
})
export class TruncatePipe implements PipeTransform {
  transform(value: string | null | undefined, maxLength: number = 100): string {
    if (!value) return '';
    if (value.length <= maxLength) return value;
    return `${value.slice(0, maxLength).trimEnd()}…`;
  }
}
