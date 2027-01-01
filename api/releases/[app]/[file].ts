import { releaseRedirect } from "../../../shared/release-route.js";

export function GET(request: Request) {
  return releaseRedirect(request, true);
}

export const HEAD = GET;
