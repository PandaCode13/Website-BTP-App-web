import { forwardAuthRequest } from "../proxy";

export function POST(request: Request) {
  return forwardAuthRequest(request, "logout", "POST");
}
