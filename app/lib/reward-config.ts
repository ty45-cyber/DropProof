/**
 * Shared demo inventory configuration.
 * Keep the on-chain Rust RewardTemplateInput and MagicSVM test fixtures aligned
 * with these values. Metadata routes and the client import this same source.
 */
export const REWARD_TIERS = [
  {
    id: 0,
    slug: "bronze",
    label: "Bronze",
    weight: 55,
    maxSupply: 1_000n,
    name: "Bronze Capsule",
    metadataPath: "/api/metadata/bronze",
    description: "The foundational tier in the DropProof demo collectible drop.",
  },
  {
    id: 1,
    slug: "silver",
    label: "Silver",
    weight: 30,
    maxSupply: 500n,
    name: "Silver Capsule",
    metadataPath: "/api/metadata/silver",
    description: "The silver tier in the DropProof demo collectible drop.",
  },
  {
    id: 2,
    slug: "gold",
    label: "Gold",
    weight: 12,
    maxSupply: 100n,
    name: "Gold Capsule",
    metadataPath: "/api/metadata/gold",
    description: "The gold tier in the DropProof demo collectible drop.",
  },
  {
    id: 3,
    slug: "mythic",
    label: "Mythic",
    weight: 3,
    maxSupply: 25n,
    name: "Mythic Capsule",
    metadataPath: "/api/metadata/mythic",
    description: "The rarest tier in the DropProof demo collectible drop.",
  },
] as const;

export type RewardTier = (typeof REWARD_TIERS)[number];
