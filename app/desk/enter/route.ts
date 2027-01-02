import { signIn } from "@/lib/admin/enter";
import { answer } from "@/lib/admin/request";

// Scrypt and the database need a little time even on a cold start.
export const maxDuration = 30;
export const POST = (request: Request) => answer(request, signIn);
