import { createServerFn } from "@tanstack/react-start";
import { getPhotoEntries } from "./get-photo-entries";

export const getPhotos = createServerFn({ method: "GET" }).handler(async () => {
  return getPhotoEntries();
});
