import { createStart, createCsrfMiddleware, createMiddleware } from "@tanstack/react-start";

import { getRequest } from "@tanstack/react-start/server";
import { describeError } from "./lib/error-capture";
import { createErrorResponse } from "./lib/error-response";

const errorMiddleware = createMiddleware().server(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (error instanceof Response) throw error;
    if (error != null && typeof error === "object" && "statusCode" in error) {
      throw error;
    }
    console.error(describeError(error));
    return createErrorResponse(getRequest());
  }
});

// Start installs this automatically when src/start.ts is absent; defining the
// file opts out, so re-add it explicitly to keep server functions protected
// from cross-site requests.
const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === "serverFn",
});

export const startInstance = createStart(() => ({
  requestMiddleware: [errorMiddleware, csrfMiddleware],
}));
