import { Directive } from '@angular/core';
import { classes } from '@app/shared/ui/helm/utils';

@Directive({
  selector: '[hlmCardDescription]',
  host: {
    'data-slot': 'card-description',
  },
})
export class HlmCardDescription {
  constructor() {
    classes(() => 'text-muted-foreground text-sm');
  }
}
