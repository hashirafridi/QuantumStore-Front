import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Create a client instance
export const queryClient = new QueryClient();

// Reusable provider component
export function ReactQueryProvider({ children }) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}