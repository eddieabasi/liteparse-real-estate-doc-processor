import * as fs from "fs";
import * as path from "path";
import { LiteParse } from "liteparse";
import Anthropic from "@anthropic-ai/sdk";
import { classifyDoc, DocType } from "./classifier";
import "dotenv/config";

const INPUT_DIR = process.argv[3] || "./transaction_docs";

const EXTRACTION_PROMPTS: Record<DocType, string> = {
  deed: "Extract: property address, parcel ID, grantor (seller), grantee (buyer), sale price, recording date, legal description.",
  appraisal: "Extract: property address, appraised value, effective date, comparable sales used, adjustments made, final value conclusion.",
  inspection: "Extract: all issues found, grouped by category (roof, foundation, electrical, plumbing, HVAC). Flag severity: minor / moderate / major.",
  lease: "Extract: property address, landlord, tenant, monthly rent, lease start date, lease end date, renewal options, security deposit, pet policy.",
  unknown: "Summarize the key facts from this real estate document.",
};

async function main(): Promise<void> {
  const parser = new LiteParse();
  const anthropic = new Anthropic();

  const files = fs.readdirSync(INPUT_DIR).filter((f) => f.endsWith(".pdf"));
  if (files.length === 0) {
    console.log(`No PDFs found in ${INPUT_DIR}`);
    return;
  }

  for (const file of files) {
    const filePath = path.join(INPUT_DIR, file);
    console.log(`\nProcessing: ${file}`);

    const result = await parser.parseFile(filePath);
    const docType = classifyDoc(file, result.text);
    console.log(`  Type: ${docType}`);

    const response = await anthropic.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: `${EXTRACTION_PROMPTS[docType]}\n\nDocument text:\n${result.text.slice(0, 6000)}`,
        },
      ],
    });

    const extraction = response.content[0].type === "text" ? response.content[0].text : "";
    console.log(`\n${extraction}\n${"─".repeat(60)}`);
  }
}

main().catch(console.error);
