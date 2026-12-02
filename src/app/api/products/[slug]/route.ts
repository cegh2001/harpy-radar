import { NextRequest, NextResponse } from "next/server";
import { getFilteredProductDetail } from "@/features/basket/application/shopping-queries";
import {
  normalizeRegionParam,
  regionFilterSchema,
  tierFilterSchema,
} from "@/features/basket/domain/query-filters";
import { PUBLIC_API_CACHE_HEADERS } from "@/shared/lib/http/cache-headers";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const params = request.nextUrl.searchParams;
    const parsedRegion = regionFilterSchema.safeParse(
      normalizeRegionParam(params.get("region"))
    );
    const parsedTier = tierFilterSchema.safeParse(params.get("tier") ?? "all");

    if (!parsedRegion.success || !parsedTier.success) {
      return NextResponse.json(
        {
          error: "INVALID_FILTER_PARAMS",
          regionIssues: parsedRegion.success ? null : parsedRegion.error.flatten(),
          tierIssues: parsedTier.success ? null : parsedTier.error.flatten(),
        },
        { status: 400 }
      );
    }

    const result = await getFilteredProductDetail(slug, {
      region: parsedRegion.data,
      tier: parsedTier.data,
      onlyInStock: params.get("onlyInStock") === "true",
    });

    if (!result.found) {
      return NextResponse.json(
        {
          error: result.error,
          receivedSlug: result.receivedSlug,
          catalogCount: result.catalogCount,
          suggestions: result.suggestions,
          availableSlugsHint: result.availableSlugsHint,
          nextAction: result.nextAction,
        },
        { status: 404, headers: PUBLIC_API_CACHE_HEADERS }
      );
    }

    return NextResponse.json(result.data, { headers: PUBLIC_API_CACHE_HEADERS });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
