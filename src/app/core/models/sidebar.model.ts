import { RouterCommands } from '../../shared/models/value-types.model';

export type SidebarNavItem = {
  label: string;
  icon?: string;
  route?: string | RouterCommands;
  exact?: boolean;
  disabled?: boolean;
  children?: SidebarNavItem[];
  badge?: string | number;
  badgeClass?: string;
}
