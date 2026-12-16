export type Drop = {
  type: "file" | "text";
  expiry: "3600" | "10800" | "86400";
  content: string | null;
  password: string | null;
  burnOnRead: boolean;
};

export type FileFields = {
  fileName: string;
  fileType: string;
  fileId: string;
};

export type FileDrop = Drop & {
  totalFiles: number;
  fileFeilds: FileFields[];
};
