import { Component, Input } from '@angular/core';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-footer',
  standalone: true,
  templateUrl: './appfooter.component.html',
  styleUrls: ['./appfooter.component.scss'],
  imports: [NgClass],
})
export class AppFooterComponent {
  @Input() appName = $localize`:@@footer.appName:My App`;
  @Input() year: string = new Date().getFullYear().toString();
  @Input() showPoweredBy = false;
  @Input() poweredByText = $localize`:@@footer.poweredBy:Powered by Angular`;
  @Input() footerClass = '';
}
