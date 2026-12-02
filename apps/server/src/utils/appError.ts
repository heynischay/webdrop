export class appError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public fieldErrors?: object,
    public isOpertaional: boolean = true,
  ) {
    super(message);
  }
}
