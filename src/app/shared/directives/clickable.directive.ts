import { Directive, EventEmitter, HostListener, Output } from '@angular/core';

@Directive({
  selector: '[appClickable]'
})
export class ClickableDirective {

  @Output() mouseClick = new EventEmitter<void>();

  constructor() { }

  @HostListener('click',['$event'])
  onClick(event: Event): void {
    this.mouseClick.emit();
  }


}
