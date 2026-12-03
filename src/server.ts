import handler from "@tanstack/react-start/server-entry";
import { describeError } from "./lib/error-capture";
import { createErrorResponse } from "./lib/error-response";

export default {
  async fetch(request: Request) {
    try {
      // Worker bindings are available through cloudflare:workers / process.env.
      // TanStack's second argument is request options, not the Worker env object.
      return await handler.fetch(request);
    } catch (error) {
      if (error instanceof Response) return error;
      console.error(describeError(error));
      return createErrorResponse(request);
    }
  },
} satisfies ExportedHandler<Env>;
