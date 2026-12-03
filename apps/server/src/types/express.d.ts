declare namespace Express {
  export interface Request {
    validatedBody: unknown;
    validatedParams: unknown;
    validatedQuery: unknown;
  }
}
