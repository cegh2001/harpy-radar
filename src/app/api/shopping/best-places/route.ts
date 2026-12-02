import { NextRequest, NextResponse } from "next/server";
import { findBestPlacesToBuy } from "@/features/basket/application/shopping-queries";
import { shoppingOptimizeRequestSchema } from "@/features/basket/domain/optimize-shopping-list";
import { NO_STORE_HEADERS } from "@/shared/lib/http/cache-headers";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const rawBody = (await request.json().catch(() => null)) as unknown;
    const parsed = shoppingOptimizeRequestSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "INVALID_SHOPPING_REQUEST",
          issues: parsed.error.flatten(),
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const plan = await findBestPlacesToBuy(parsed.data);
    return NextResponse.json(plan, { headers: NO_STORE_HEADERS });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      { error: message },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
