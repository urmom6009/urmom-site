export const supportOrigin = "https://support.urmom.systems";
export const studioOrigin = "https://urmom.systems";
export const servicePaths = ["/home", "/sm-biz"] as const;
type ServicePath = (typeof servicePaths)[number];

export function isServicePath(path: string): path is ServicePath {
  return servicePaths.some(service => service === path);
}

function previewLinks() {
  return process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_LOCAL_PREVIEW === "1";
}

export function serviceHref(path: ServicePath) {
  return (previewLinks() ? "" : supportOrigin) + path + "/";
}

export function supportRequestHref() {
  return (previewLinks() ? "" : studioOrigin) + "/tech-support/#request";
}
