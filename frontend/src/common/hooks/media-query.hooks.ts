import { useEffect, useState } from "react";
import {
  generateMaxWidthMediaQuery,
  getMediaQueryMatches,
} from "@/common/utils/media-query.utils";

export const useMediaQuery = (query: string) => {
  const [matches, setMatches] = useState<boolean>(getMediaQueryMatches(query));

  useEffect(() => {
    const mediaQueryList = window.matchMedia(query);

    const handleChange = (event: MediaQueryListEvent) => {
      setMatches(event.matches);
    };

    mediaQueryList.addEventListener("change", handleChange);

    return () => {
      mediaQueryList.removeEventListener("change", handleChange);
    };
  }, [query]);

  return matches;
};

export const useIsMobile = () => {
  return useMediaQuery(generateMaxWidthMediaQuery("md"));
};
