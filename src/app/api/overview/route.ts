import { NextRequest, NextResponse } from "next/server";
import { getMarketOverview } from "@/features/basket/application/shopping-queries";
import {
  normalizeRegionParam,
  regionFilterSchema,
} from "@/features/basket/domain/query-filters";
import { PUBLIC_API_CACHE_HEADERS } from "@/shared/lib/http/cache-headers";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const parsedRegion = regionFilterSchema.safeParse(
      normalizeRegionParam(request.nextUrl.searchParams.get("region"))
    );
    if (!parsedRegion.success) {
      return NextResponse.json(
        {
          error: "INVALID_REGION",
          issues: parsedRegion.error.flatten(),
        },
        { status: 400 }
      );
    }

    const overview = await getMarketOverview(parsedRegion.data);
    return NextResponse.json(overview, { headers: PUBLIC_API_CACHE_HEADERS });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
