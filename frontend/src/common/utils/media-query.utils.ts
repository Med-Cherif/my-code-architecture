import { breakpoints } from "../data/breakpoints.data";
import type { BreakpointKey } from "../interfaces/breakpoint.d";

export const getMediaQueryMatches = (q: string): boolean => {
  if (typeof window !== "undefined") {
    return window.matchMedia(q).matches;
  }
  return false;
};

export const generateMinWidthMediaQuery = (
  breakpoint: BreakpointKey | number,
) => {
  const value =
    typeof breakpoint === "number" ? breakpoint : breakpoints[breakpoint];
  return `(min-width: ${value}px)`;
};

export const generateMaxWidthMediaQuery = (
  breakpoint: BreakpointKey | number,
) => {
  const value =
    typeof breakpoint === "number" ? breakpoint : breakpoints[breakpoint];
  return `(max-width: ${value - 1}px)`;
};

export const generateBetweenMediaQuery = (
  min: BreakpointKey | number,
  max: BreakpointKey | number,
) => {
  const minVal = typeof min === "number" ? min : breakpoints[min];
  const maxVal = typeof max === "number" ? max : breakpoints[max];
  return `(min-width: ${minVal}px) and (max-width: ${maxVal - 1}px)`;
};
