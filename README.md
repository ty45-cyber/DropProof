# DropProof

DropProof is a Solana Devnet collectible-drop application built from the MagicBlock Gachapon example. It combines a 3D capsule-opening interface, MagicBlock Verifiable Randomness (VRF), finite on-chain reward inventory, and Metaplex Core assets.

> **Network and product scope:** this build uses the MagicBlock base-layer VRF flow on Solana Devnet. It does not currently use Ephemeral Rollups, a marketplace, payments, or a production wallet adapter. The browser-generated wallet is a devnet demo keypair only.

## What the app does

1. Creates or reuses a local demo wallet in browser `localStorage`.
2. Derives a deterministic machine PDA from the wallet and machine ID.
3. Initializes a versioned `machine_v2` account and its treasury/update-authority PDAs.
4. Uploads four immutable reward templates with weights and finite maximum supplies.
5. Reserves one unit of total inventory and records a pending pull before requesting MagicBlock VRF randomness.
6. Accepts the callback only when the configured VRF identity signs it.
7. Selects from reward tiers that still have stock using rejection sampling to avoid modulo bias.
8. Creates a Metaplex Core asset for the player, records the reward ID and marks the pull settled.
9. Exposes transaction, account, reward and metadata links for inspection.

If a VRF callback does not arrive, a player can cancel the pending pull after the 180-second expiry window. Cancellation releases the reserved inventory slot; **it does not refund the treasury top-up, VRF request charge, or transaction fees**.

## Demo reward configuration

The configuration is shared between the frontend and metadata route in `app/lib/reward-config.ts`.

| Tier      |  Weight | Maximum supply |
| --------- | ------: | -------------: |
| Bronze    |      55 |          1,000 |
| Silver    |      30 |            500 |
| Gold      |      12 |            100 |
| Mythic    |       3 |             25 |
| **Total** | **100** |      **1,625** |

The weights are applied across tiers that still have inventory. Consequently, the effective probabilities can change as a tier sells out; they are not fixed lifetime percentages. The contract enforces each tier's maximum supply and the total supply cap.

The machine configuration is immutable after upload. To create a different drop configuration, initialize a new machine rather than attempting to overwrite an existing machine.

## Devnet addresses

| Component              | Address                                        |
| ---------------------- | ---------------------------------------------- |
| DropProof program      | `5q1a1rA56zJTmEUeNdceFGPR6QQRWYmFJjckucTadnDd` |
| RPC                    | `https://rpc.magicblock.app/devnet`            |
| MagicBlock VRF program | `Vrf1RNUjXmQGjmQrQLvJHs9SNkvDJEsRVFPkfSQUwGz`  |
| VRF queue              | `Cuj97ggrhhidhbu39TijNVqE74xvKJ69gDervRUXAxGh` |
| VRF identity signer    | `9irBy75QS2BN81FUgXuHcjqceJJRuc9oDkAe8TKVvvAw` |
| Metaplex Core          | `CoREENxT6tW1HoK8ypY1SxRMZTcVPm7R94rH4PZNhX7d` |

## Important account-layout migration

This update changes the machine PDA seed from `machine` to `machine_v2` and adds supply and pending-reservation fields to the machine, reward and pending-pull account layouts. This deliberately prevents the new program from trying to deserialize old Gachapon machine accounts using the new schema.

- Existing v1 machine accounts are not migrated or reused by this build.
- The program ID remains the same in the checked-in configuration; the updated program must be built and deployed before using the updated frontend.
- New machines are derived with the `machine_v2` seed. Existing v1 assets remain on-chain but are not included in the new machine's counters.
- The generated Anchor IDL must be regenerated after `anchor build`; do not reuse an old IDL for this source.

## Metadata hosting requirement

The `app/app/api/metadata/[tier]/route.ts` endpoint serves JSON metadata for the four capsule tiers, and static artwork lives under `app/public/images/dropproof/`.

The on-chain Core asset stores an immutable metadata URI. Therefore, **deploy the frontend to a public HTTPS URL before initializing and uploading a machine configuration**. Then set `NEXT_PUBLIC_METADATA_BASE_URL` to that exact public origin. Do not configure a Devnet asset with `localhost` metadata: other wallets and explorers cannot reach your local machine.

Start with the example file:

```bash
cd app
cp .env.example .env.local
```

Edit `.env.local` and set the public app origin, for example:

```dotenv
NEXT_PUBLIC_METADATA_BASE_URL=https://your-real-deployment.vercel.app
```

Rebuild/restart the Next.js app after changing this variable. The app rejects an HTTP or localhost metadata origin before it funds or initializes a machine.

## Toolchain

The Rust program is pinned to Anchor `1.0.2` and `anchor-lang = 1.0.2`. Use a compatible Anchor CLI when building this repository. If AVM is installed:

```bash
avm use 1.0.2
anchor --version
```

The source README from the example used Rust `1.89.0` for program builds and a newer stable toolchain for MagicSVM tests. Check your installed toolchain before switching versions.

The frontend package uses Yarn Classic (`1.22.22`) and Node.js 24.x.

## Build the program

From the repository root:

```bash
anchor build
```

The build must complete successfully before deployment. Review the generated IDL under `target/idl/` and ensure the deployed program ID matches the ID declared in `programs/gachapon-example/src/lib.rs` and `Anchor.toml`.

Deploy only when you have confirmed the program keypair and target cluster:

```bash
anchor deploy --provider.cluster devnet
```

Do not deploy a program using an unverified or mismatched deploy keypair.

## Run the frontend

```bash
cd app
yarn install
cp .env.example .env.local
# Set NEXT_PUBLIC_METADATA_BASE_URL in .env.local to a real public HTTPS URL.
yarn typecheck
yarn dev
```

The frontend opens at `http://localhost:3000` by default. It may be run locally while pointing `NEXT_PUBLIC_METADATA_BASE_URL` to an already deployed public copy of the metadata API.

## Tests

The MagicSVM test manifest expects the shared helper crate at:

```text
../../../magicblock-examples/test-utils/rust
```

That helper is not included in this source archive. The original workspace must be cloned beside `~/projects` as `~/magicblock-examples`, or the `test-utils` path in `tests-magicsvm-rs/Cargo.toml` must be updated to the location of that helper crate.

Once the helper path and Rust dependencies are present:

```bash
cargo +stable test --manifest-path tests-magicsvm-rs/Cargo.toml
```

The current MagicSVM tests cover initialization, treasury funding, configuration writes, authority checks, and pending pull/VRF request accounting. The test harness does not include Metaplex Core's native program, so the actual callback mint must additionally be exercised against Devnet.

## Fee notes

The program transfers `0.01 SOL` from the authority to the treasury at initialization and `0.01 SOL` from the player to the treasury for each pull. The MagicBlock VRF request also incurs its own queue charge, and the player pays the Solana transaction fee. The 0.01 SOL transfer is a treasury top-up, not a refundable entry deposit.

## Security and production limitations

- VRF authenticates randomness; it does not itself prove that the published weights, reward supply or metadata were fair. Those values are enforced by this program's immutable configuration and supply checks.
- A single machine can have multiple pending requests. Requests are bounded by total remaining inventory and expire after 180 seconds, but there is not yet a per-wallet pending-request quota.
- Expiry cancellation releases inventory but does not refund prior transfers or VRF charges.
- The local wallet private key is stored in browser `localStorage`. This is strictly for a Devnet demonstration and must be replaced with a wallet adapter before production use.
- There is no marketplace, token, fiat/crypto payment flow, purchase UI, or automated refund mechanism.
- The callback/mint flow, account migration, and full frontend build must be tested against the current deployed Devnet program before describing the integration as verified.

## License and attribution

This repository is adapted from the MagicBlock Labs Gachapon example and its VRF/Metaplex Core integration. Retain the upstream license and attribution requirements when redistributing the source.
