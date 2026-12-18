import { handleApiRequest } from "../../server/api-handler.mjs";

export default async (req) => {
  return handleApiRequest(req);
};

export const config = {
  path: ["/api/*"]
};
