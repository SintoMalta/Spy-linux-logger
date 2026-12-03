import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withMutation } from "@/server/http";
import { canManageProgramme } from "@/server/auth/rbac";
import { AuthError } from "@/server/auth/session";
import { adviceUpdateData } from "@/server/governance/advice";

const schema = z.object({
  category: z.string().optional(),
  title: z.string().optional(),
  body: z.string().optional(),
  status: z.enum(["OPEN", "IN_PROGRESS", "ACCEPTED", "DECLINED", "DEFERRED"]).optional(),
  responseNotes: z.string().optional(),
  followUpDate: z.string().optional().nullable(),
  softDelete: z.boolean().optional(),
});

export async function PATCH(request: Request, ctx: { params: Promise<{ id: string }> }) {
  return withMutation(request, async (user) => {
    if (!canManageProgramme(user) && user.role !== "ADVISER") {
      throw new AuthError("FORBIDDEN", "Insufficient permissions");
    }
    const { id } = await ctx.params;
    const body = schema.parse(await request.json());
    return prisma.adviceItem.update({
      where: { id },
      data: adviceUpdateData(body),
    });
  });
}
