import { Directive, HostBinding, HostListener, Input } from '@angular/core';
@Directive({
  selector: '[appHover]',
  standalone: true,
})
export class HoverDirective {
  @Input() appHoverColor = '';
  @HostBinding('style.backgroundColor') bg = '';
  @HostBinding('style.cursor') cursor = 'pointer';

  @HostListener('mouseenter') onEnter() {
    this.bg = this.appHoverColor || '';
  }

  @HostListener('mouseleave') onLeave() {
    this.bg = '';
  }
}
