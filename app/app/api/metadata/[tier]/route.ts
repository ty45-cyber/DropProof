import { NextResponse } from "next/server";
import { REWARD_TIERS } from "@/lib/reward-config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ tier: string }>;
};

export async function GET(request: Request, { params }: RouteContext) {
  const { tier: requestedTier } = await params;
  const tier = requestedTier.toLowerCase();
  const metadata = REWARD_TIERS.find((item) => item.slug === tier);

  if (!metadata) {
    return NextResponse.json(
      { error: "Unknown DropProof reward tier" },
      { status: 404 },
    );
  }

  const origin = new URL(request.url).origin;
  const image = `${origin}/images/dropproof/${tier}.svg`;

  return NextResponse.json(
    {
      name: `DropProof ${metadata.label} Capsule`,
      symbol: "DPRF",
      description: metadata.description,
      image,
      external_url: origin,
      attributes: [
        { trait_type: "Collection", value: "DropProof" },
        { trait_type: "Tier", value: metadata.label },
        { trait_type: "Tier Rank", value: metadata.id + 1 },
        { trait_type: "Base Weight", value: metadata.weight },
        { trait_type: "Maximum Supply", value: Number(metadata.maxSupply) },
        { trait_type: "Network", value: "Solana Devnet" },
      ],
      properties: {
        category: "image",
        files: [{ uri: image, type: "image/svg+xml" }],
      },
    },
    {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, max-age=300, stale-while-revalidate=600",
      },
    },
  );
}
