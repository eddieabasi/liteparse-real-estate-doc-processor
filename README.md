# LiteParse — Real Estate Document Processor

A local document processing agent for real estate transactions. Extracts key facts from deeds, appraisal reports, inspection reports, and lease agreements — entirely on-device, no cloud.

## What it does
- Extracts: property address, parcel ID, sale price, buyer/seller, key dates, contingencies
- Inspection report summarizer — flags major issues by category (roof, foundation, electrical)
- Lease term extractor: rent, term, renewal options, deposit, pet policy
- Side-by-side comparison of two appraisal reports
- 100% local — client PII never leaves the machine

## Stack
- **Parser:** LiteParse (local, TS-native)
- **Orchestration:** LlamaIndex.TS
- **Vector store:** LanceDB (embedded)
- **LLM:** Claude Haiku 4.5 or local Ollama
- **UI:** Express + React or Electron

## Quickstart

```bash
npm install
cp .env.example .env   # optional: ANTHROPIC_API_KEY
npx ts-node src/index.ts --input ./transaction_docs/
```

## Project structure
```
.
├── src/
│   ├── index.ts         # CLI entry point
│   ├── parsers/
│   │   ├── deed.ts      # Deed extractor
│   │   ├── appraisal.ts # Appraisal extractor
│   │   ├── inspection.ts# Inspection report extractor
│   │   └── lease.ts     # Lease extractor
│   └── classifier.ts    # Doc-type classifier
├── transaction_docs/    # Drop PDFs here
├── package.json
├── tsconfig.json
└── .env.example
```
