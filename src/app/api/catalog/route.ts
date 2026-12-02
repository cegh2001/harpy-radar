import { NextResponse } from "next/server";
import { getCatalogItems } from "@/features/basket/application/shopping-queries";
import { PUBLIC_API_CACHE_HEADERS } from "@/shared/lib/http/cache-headers";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const items = await getCatalogItems();
    return NextResponse.json(
      { total: items.length, items },
      { headers: PUBLIC_API_CACHE_HEADERS }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
