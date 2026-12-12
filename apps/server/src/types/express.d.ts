declare namespace Express {
  export interface Request {
    validatedBody: unknown;
    validatedParams: unknown;
    validatedQuery: unknown;
    files: {
      dropId: string;
      fileFields: {
        fileName: string;
        fileType: string;
        fileId: string;
      }[];
    };
  }
}
