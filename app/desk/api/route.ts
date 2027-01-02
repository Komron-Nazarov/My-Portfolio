import { manage } from "@/lib/admin/manage";
import { answer } from "@/lib/admin/request";

export const maxDuration = 30;
export const POST = (request: Request) => answer(request, manage);
