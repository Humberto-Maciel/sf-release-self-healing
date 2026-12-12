# SF Release Self-Healing Engine

[![Salesforce Metadata](https://img.shields.io/badge/Salesforce-Metadata_v60.0%2B-00A1E0?style=flat-square&logo=salesforce&logoColor=white)](https://developer.salesforce.com)
[![TypeScript](https://img.shields.io/badge/Engine-TypeScript_%7C_Node.js-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-10B981?style=flat-square)](./LICENSE)

> **Autonomous Error Interception, Semantic Failure Diagnosis & Pre-Deploy Self-Healing Engine for Salesforce Releases.**

---

## Executive Summary

Enterprise Salesforce CI/CD pipelines frequently stall on deployment windows due to missing metadata references, schema mismatches, or out-of-sync Apex unit tests. **SF Release Self-Healing Engine** wraps headless Salesforce CLI (`sf`) validations to catch issues early, analyze root causes semantically, and apply policy-governed fixes inside isolated Git branches before production deployment.

### Key Capabilities
1. **Headless Failure Interception:** Captures validation and deployment errors in real time via Salesforce CLI (`sf`).
2. **Semantic Log Parsing:** Pinpoints missing custom fields, Apex test assertion mismatches, and XML schema violations.
3. **Policy-Governed Auto-Patching:** Synthesizes missing metadata definitions and applies isolated patches under strict `PolicyGate` validation rules.
4. **Git Branch Isolation:** Creates isolated `sf-heal/*` branches so main release branches stay auditable and clean.
5. **Executive Terminal Scorecard:** Produces a clear summary of intercepted failures, applied patches, and validation status.

---

## Project Structure

```text
├── bin/sf-heal.js               # CLI entrypoint
├── src/
│   ├── index.ts                 # Orchestration loop
│   ├── core/
│   │   ├── CliRunner.ts         # Headless Salesforce CLI runner
│   │   └── GitIsolationManager.ts
│   ├── engine/
│   │   ├── LogParser.ts         # Semantic error classifier
│   │   ├── AutoPatcher.ts       # Metadata & Apex patch synthesizer
│   │   └── PolicyGate.ts        # Governance & compliance guardrails
│   └── reporters/
│       └── ConsoleReporter.ts   # Executive release scorecard
└── demo-scenarios/              # Sample Apex classes for local testing
```

---

## Quick Start

```bash
npm install
npm run build
node bin/sf-heal.js --target-org <YOUR_SANDBOX_ALIAS> --source demo-scenarios/foodhub-order --story US-0004821
```

---

## Author

Built by **Humberto Maciel** — Senior Functional Consultant & Salesforce Specialist (7x Salesforce Certified · Energy & Utilities Cloud & OmniStudio · Salesforce DevOps).  
[humbertomaciel.click](https://humbertomaciel.click) · [LinkedIn](https://www.linkedin.com/in/humbertomaciel/) · [YouTube](https://www.youtube.com/@Humberto.Maciel)
