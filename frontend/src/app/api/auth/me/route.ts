import { forwardAuthRequest } from "../proxy";

export function GET(request: Request) {
  return forwardAuthRequest(request, "me", "GET");
}
