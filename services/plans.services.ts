import { cacheLife, cacheTag } from "next/cache";
import { apiClient } from "@/lib/apiClient";

export async function getGuestPlans() {
  "use cache";

  cacheLife("hours");
  cacheTag("guest-plans");

  try {
    const data = await apiClient<any>("/guest-plans");
    return data.data || data;
  } catch (error) {
    return [];
  }
}
