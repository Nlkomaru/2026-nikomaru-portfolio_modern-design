import { createServerFn } from "@tanstack/react-start";
import { sweets } from "./sweets";

export const getSweets = createServerFn({ method: "GET" }).handler(async () => {
  return sweets;
});
