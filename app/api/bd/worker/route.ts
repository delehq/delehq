import { serviceStore } from "@/lib/bd/store";
import { workerTick } from "@/lib/bd/worker";
import { bearer, apiError } from "@/lib/bd/http";

export const runtime = "nodejs";
export const maxDuration = 300;
export async function POST(request: Request) {
  try {
    bearer(request, process.env.BD_WORKER_TOKEN);
    return Response.json(
      await workerTick(serviceStore(), "scheduled-http", 5, undefined, 18000),
    );
  } catch (error) {
    return apiError(error);
  }
}
