import { NextRequest, NextResponse } from "next/server";
import { writeFileSync, mkdirSync } from "fs";
import { join } from "path";
import { LiteParse } from "liteparse";
import Anthropic from "@anthropic-ai/sdk";
import { classifyDoc } from "../../../src/classifier";

const parser = new LiteParse();
const anthropic = new Anthropic();

const PROMPTS: Record<string, string> = {
  deed: "Extract: property address, parcel ID, grantor (seller), grantee (buyer), sale price, recording date, legal description.",
  appraisal: "Extract: property address, appraised value, effective date, comparable sales, final value conclusion.",
  inspection: "Extract all issues grouped by category (roof, foundation, electrical, plumbing, HVAC). Flag severity: minor / moderate / major.",
  lease: "Extract: property address, landlord, tenant, monthly rent, lease start/end date, renewal options, security deposit, pet policy.",
  unknown: "Summarize the key facts from this real estate document.",
};

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const file = form.get("file") as File;
  if (!file) return NextResponse.json({ error: "No file" }, { status: 400 });

  mkdirSync("/tmp/realdocs", { recursive: true });
  const path = join("/tmp/realdocs", file.name);
  writeFileSync(path, Buffer.from(await file.arrayBuffer()));

  const result = await parser.parseFile(path);
  const docType = classifyDoc(file.name, result.text);

  const response = await anthropic.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 1024,
    messages: [{ role: "user", content: `${PROMPTS[docType]}\n\nDocument:\n${result.text.slice(0, 6000)}` }],
  });

  const extraction = response.content[0].type === "text" ? response.content[0].text : "";
  return NextResponse.json({ docType, extraction });
}
