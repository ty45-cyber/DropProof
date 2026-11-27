# DropProof update package notes

This package contains a coordinated source update for the frontend and Anchor program. It is not a compiled release and has not been deployed.

## Main changes

- Rebranded page metadata and product-facing UI as DropProof while retaining the existing 3D Gachapon interaction.
- Replaced the machine PDA seed with `machine_v2` so the new account schema is not decoded from legacy machine accounts.
- Added finite `max_supply` per reward tier, `total_supply`, and `pending_count` accounting.
- Reserved inventory before the VRF request and released reservations on successful settlement or expiry cancellation.
- Added a player-authorized `cancel_pull` instruction after 180 seconds.
- Added configuration immutability, metadata URI validation, state consistency checks, checked counters, and unbiased weighted sampling.
- Updated the TypeScript instruction builder and Borsh decoders to match the new Rust account/input layouts.
- Added shared reward-tier configuration, HTTP JSON metadata route, and four SVG reward illustrations.
- Updated MagicSVM test fixtures for the new account fields.

## Files to pay attention to

| File                                   | Why it changed                                                                                                               |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `programs/gachapon-example/src/lib.rs` | Anchor instructions, accounts, finite supply, callback and cancellation logic                                                |
| `app/lib/reward-config.ts`             | Shared reward tier source of truth                                                                                           |
| `app/lib/gachapon-devnet.ts`           | PDA seeds, instruction serialization, metadata URI and Borsh decoding                                                        |
| `app/app/page.tsx`                     | DropProof interface, inventory/odds, status and cancellation UX                                                              |
| `app/app/api/metadata/[tier]/route.ts` | Metaplex JSON metadata endpoint                                                                                              |
| `app/public/images/dropproof/*.svg`    | Tier artwork                                                                                                                 |
| `tests-magicsvm-rs/tests/magicsvm.rs`  | Updated fixtures and supply/reservation assertions                                                                           |
| `Anchor.toml` and Cargo manifests      | Preserve the repository's Anchor dependency pins; test helper path references the original sibling MagicBlock examples clone |

## Apply safely

1. Back up the current project folder.
2. Extract this package so that it replaces the `dropproof/` source tree.
3. Set `NEXT_PUBLIC_METADATA_BASE_URL` to a real public HTTPS URL before uploading the immutable reward configuration.
4. Select Anchor CLI 1.0.2 with AVM if installed, then run `anchor build`.
5. Run `yarn typecheck` in `app/` and the MagicSVM test command after confirming its shared helper dependency is present.
6. Deploy the updated program and confirm its program ID before using the updated frontend.

## Validation status in this package-generation environment

Source files, JSON manifests, the SVG artwork, key Anchor discriminators, and TypeScript/Rust field-order consistency were inspected. This environment did not have Anchor, Cargo/Rust, or the frontend dependencies installed, and package registry access was unavailable. Therefore no successful Anchor build, TypeScript typecheck, Next.js production build, MagicSVM test run, or Devnet transaction is claimed.
