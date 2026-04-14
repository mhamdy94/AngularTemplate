import { RouterCommands } from '../../shared/models/value-types.model';

export type NavbarItem = {
  label: string;
  route?: string | RouterCommands;
  exact?: boolean;
  icon?: string;
  disabled?: boolean;
  badge?: string | number;
  badgeClass?: string;
  externalUrl?: string;
  target?: '_blank' | '_self' | '_parent' | '_top';
  children?: NavbarItem[];
}
