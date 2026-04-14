import { Component, input } from '@angular/core';
import { NgClass } from '@angular/common';
import { LanguageSwitcherComponent } from '../language-switcher/language-switcher.component';

@Component({
  selector: 'app-header',
  standalone: true,
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
  imports: [LanguageSwitcherComponent, NgClass],
})
export class AppHeaderComponent {
  readonly showLanguageSwitcher = input(true);
  readonly headerClass = input('');
}
