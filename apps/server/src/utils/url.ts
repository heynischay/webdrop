import chalk from "chalk";
import { httpStatus } from "../types/enums.js";
import { appError } from "./appError.js";
import type { Url } from "node:url";
const baseUrl = process.env.SERVER_URL || `http://localhost:3000/api/`;

// Create a link with a path and query parameters

export const createServerLink = (
  dropId: string,
  path?: string,
  queryParams?: { token: string } | null,
) => {
  let serverLink: string;

  if (path && path.length > 0 && queryParams && queryParams.token) {
    let url = new URL(`drops/${encodeURIComponent(dropId)}/${path}`, baseUrl);
    url.searchParams.set("token", queryParams.token);

    serverLink = url.href;
    console.log("Download Locked Link", serverLink);
  } else if (path && path.length > 0) {
    let url = new URL(`drops/${encodeURIComponent(dropId)}/${path}`, baseUrl);

    serverLink = url.href;
    console.log("Download Link ", serverLink);
  } else {
    serverLink = new URL(
      `drops/${encodeURIComponent(dropId)}`,
      baseUrl,
    ).toString();

    console.log("drop Link  ", serverLink);
  }

  if (typeof serverLink !== "string") {
    console.log(chalk.red("Error at creating server link  value:", serverLink));
    throw new appError(httpStatus.InternalServerError, "something went wrong");
  }

  return serverLink;
};

// Output: "http://localhost:3000/api/drops/:dropId/"
