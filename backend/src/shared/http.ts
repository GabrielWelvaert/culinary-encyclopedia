import type {
  APIGatewayProxyEventV2,
  APIGatewayProxyStructuredResultV2,
} from "aws-lambda";

// this file simplifies some AWS lambda types
// and provides a helper for returning JSON responses
// used across backend

export type HttpEvent = APIGatewayProxyEventV2;
export type HttpResult = APIGatewayProxyStructuredResultV2;

/** Handles one route. Keyed by API Gateway route key, e.g. "GET /recipes/{id}". */
export type RouteHandler = (event: HttpEvent) => Promise<HttpResult>;
export type Routes = Record<string, RouteHandler>;

export const json = (statusCode: number, body: unknown): HttpResult => ({
  statusCode,
  headers: { "content-type": "application/json" },
  body: JSON.stringify(body),
});
