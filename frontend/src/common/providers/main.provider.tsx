import { QueryClientProvider } from "./query-client.provider";

export const MainProvider = ({ children }: { children: React.ReactNode }) => {
  return <QueryClientProvider>{children}</QueryClientProvider>;
};
