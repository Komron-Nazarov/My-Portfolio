import "server-only";
import { unstable_cache } from "next/cache";
import { askGitHub, keepFor, repositoryChecker } from "./repository-status";

const saved = unstable_cache((name: string) => askGitHub(name), ["repository-status"], { revalidate: keepFor / 1000 });

export const isPublicRepository = repositoryChecker((name) => askGitHub(name), saved);
