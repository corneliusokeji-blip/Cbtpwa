import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useSampleTest() {
  return useQuery({
    queryKey: [api.test.getSample.path],
    queryFn: async () => {
      const res = await fetch(api.test.getSample.path);
      if (!res.ok) throw new Error("Failed to fetch sample test");
      return api.test.getSample.responses[200].parse(await res.json());
    },
    enabled: false, // Don't fetch automatically, only on button click usually
  });
}
