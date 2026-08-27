export const MISCRIT_IMAGE_BASE_URL = "https://cdn.worldofmiscrits.com/avatars";
export const MISCRIT_BACK_IMAGE_BASE_URL = "https://cdn.worldofmiscrits.com/miscrits";

function getMiscritFilename(name: string): string {
  return encodeURIComponent(name.trim().toLowerCase().replace(/\s+/g, "_"));
}

export function getMiscritImageUrl(name: string): string {
  return `${MISCRIT_IMAGE_BASE_URL}/${getMiscritFilename(name)}_avatar.png`;
}

export function getMiscritBackImageUrl(name: string): string {
  return `${MISCRIT_BACK_IMAGE_BASE_URL}/${getMiscritFilename(name)}_back.png`;
}
