import type { BreakpointKey } from "../interfaces/breakpoint.d";

export const breakpoints: Record<BreakpointKey, number> = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  dxl: 1536,
};
