export const extractPassword = (rawData: string) => {
  const { password, ...rest } = JSON.parse(rawData);
  return rest;
};
