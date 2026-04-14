import { Injectable, signal } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { SidebarNavItem } from '../models/sidebar.model';

@Injectable({ providedIn: 'root' })
export class SidebarDataService {
  private readonly mockItems: SidebarNavItem[] = [
    {
      label: 'UI Components',
      icon: 'squares-2x2',
      route: ['/components'],
    },
    {
      label: 'Dashboard',
      icon: 'chart-pie',
      route: ['/components'],
    },
    {
      label: 'Users',
      icon: 'user-group',
      route: ['/components'],
    },
    {
      label: 'Settings',
      icon: 'cog-6-tooth',
      route: ['/components'],
    },
    {
      label: 'Reports',
      icon: 'chart-bar',
      route: ['/components'],
    },
  ];

  private readonly activeItem = signal<SidebarNavItem | null>(null);

  readonly activeItemSignal = this.activeItem.asReadonly();

  getSidebarItems(): Observable<SidebarNavItem[]> {
    return of(this.mockItems).pipe(delay(250));
  }

  selectItem(item: SidebarNavItem | null): void {
    this.activeItem.set(item);
  }
}
