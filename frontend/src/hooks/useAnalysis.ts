import { useMutation, useQuery } from "@tanstack/react-query";
import { analysisApi } from "../lib/services";

export const useAnalyzeImage = () => {
  return useMutation({
    mutationFn: analysisApi.uploadAndAnalyze,
  });
};

export const useHistory = () => {
  return useQuery({
    queryKey: ["history"],
    queryFn: async () => {
      const data = await analysisApi.history();
      return data.items;
    },
  });
};
