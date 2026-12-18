import { z } from "zod";
import { requireBdRole } from "@/lib/bd/auth";
import { serviceStore } from "@/lib/bd/store";
import { dashboardData } from "@/lib/bd/dashboard";
import { AdminCommand, runAdminCommand } from "@/lib/bd/admin";
import { sameOrigin, boundedBody, apiError, rateLimit } from "@/lib/bd/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  try {
    const { db, user } = await requireBdRole();
    await rateLimit(`read:${user.id}`, 120);
    const params = new URL(request.url).searchParams;
    const query = z
      .object({
        view: z.string().max(30).optional(),
        search: z.string().max(150).optional(),
        status: z.string().max(30).optional(),
        id: z.string().uuid().optional(),
        page: z.coerce.number().int().min(1).max(100000).optional(),
      })
      .parse(Object.fromEntries(params));
    return Response.json(await dashboardData(db, query), {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    return apiError(error);
  }
}
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    const { user, role } = await requireBdRole(["owner", "operator"]);
    await rateLimit(`write:${user.id}`, 30);
    const command = AdminCommand.parse(JSON.parse(await boundedBody(request)));
    return Response.json(
      await runAdminCommand(serviceStore(), user.id, role, command),
    );
  } catch (error) {
    return apiError(error);
  }
}
