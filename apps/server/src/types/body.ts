export type FileFields = {
  fileName: string;
  fileType: string;
  fileId: string;
};

export type BaseDrop = {
  expiry: "3600" | "10800" | "86400";
  password: string | null;
  burnOnRead: boolean;
};

export type TextDrop = BaseDrop & {
  type: "text";
  content: string;
};

export type FileDrop = BaseDrop & {
  type: "file";
  totalFiles: number;
  fileFields: FileFields[];
};

export type MixedDrop = BaseDrop & {
  type: "mixed";
  content: string;
  totalFiles: number;
  fileFields: FileFields[];
};

export type Drop = TextDrop | FileDrop | MixedDrop;
