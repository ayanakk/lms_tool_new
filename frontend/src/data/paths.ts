// Where the database and uploaded files live. Normally frontend/data.
// Setting LMS_DATA_DIR uses another folder instead (handy for tests, so real data is never touched).
import "server-only";
import path from "node:path";

export const DATA_DIR = process.env.LMS_DATA_DIR ? path.resolve(process.env.LMS_DATA_DIR) : path.join(process.cwd(), "data");
