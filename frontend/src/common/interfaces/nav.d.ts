import { type IconType } from "react-icons/lib";

export interface NavLink {
  label: string;
  href?: string;
  items?: NavLink[];
  Icon: IconType;
}

export interface NavLinksGroup {
  label: string;
  links: NavLink[];
}
