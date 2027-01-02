import "server-only";
import { adminConfigured } from "./admin/config";

// Saved texts and projects are read only where the admin area is set up. Everywhere else, and whenever
// something saved is missing, broken or against the publishing rules, the pages use app/data.
export const savedContentEnabled = adminConfigured;
