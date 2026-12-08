export type Drop = {
  type: "file" | "text";
  expiry: "3600" | "10800" | "86400";
  password: string | null;
  burnOnRead: boolean;
};
