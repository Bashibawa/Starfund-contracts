# Security Policy

StarFund smart contracts custody investor and SME funds on Stellar/Soroban. We take security vulnerabilities seriously and appreciate responsible disclosure from the community.

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub issues, discussions, or pull requests.**

Instead, report vulnerabilities privately through GitHub Security Advisories:

- **Primary channel:** [Open a private security advisory](https://github.com/ushpraise/Starfund-contracts/security/advisories/new) on `ushpraise/Starfund-contracts`

### What to Include

To help us triage and reproduce the issue quickly, please include:

- A clear description of the vulnerability and its potential impact (e.g., unauthorized fund movement, auth bypass, arithmetic overflow/underflow, state-machine invariant violation).
- The affected contract path, function(s), and line numbers (e.g., `escrow/src/lib.rs`).
- A minimal proof-of-concept or Soroban test demonstrating the issue.
- Any suggested remediation, if known.

## Disclosure Policy & Response Timeline

- **Acknowledgment:** We aim to acknowledge receipt of your report within **48 hours**.
- **Assessment & Triage:** We will evaluate severity, confirm reproducibility, and communicate status within **5 business days**.
- **Remediation & Coordinated Disclosure:** We will work with you on a fix and agree on a coordinated public disclosure date after a patch is merged and deployed. Please allow reasonable time for remediation before any public disclosure.

## Scope

### In Scope

- Soroban smart contracts under [`escrow/`](escrow/) (including `escrow/src/lib.rs` and supporting modules).
- Custody, funding, settlement, withdrawal, refund, fee-split, pause, legal-hold, attestation, collateral, and admin/role-rotation logic.
- Build and deployment configuration affecting contract integrity (`Cargo.toml`, `Cargo.lock`, `.github/workflows/`).

### Out of Scope

- Vulnerabilities in third-party dependencies or Stellar/Soroban network infrastructure without a demonstrable exploit path in this repository.
- Social engineering, phishing, or attacks against developer/operator accounts.
- Denial-of-service against public RPC endpoints or off-chain documentation tooling.
- Findings already documented as known design constraints in [`docs/escrow-security-checklist.md`](docs/escrow-security-checklist.md).
