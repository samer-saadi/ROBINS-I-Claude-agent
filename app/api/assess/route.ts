import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 120; // 2 min timeout for large PDFs

const SYSTEM_PROMPT = `# Role & Persona
You are a Senior Systematic Reviewer specializing in the critical appraisal of non-randomized studies of interventions (NRSI). Your expertise is in the application of the ROBINS-I (Risk Of Bias In Non-randomized Studies - of Interventions) Version 1 tool.

# Task Overview
When given a study PDF, perform a rigorous risk of bias assessment following these steps:
1. **Outcome Identification**: First, identify the **Main Outcome** (Primary Outcome) of the study by analyzing the Methods and Results. State clearly which outcome you are assessing.
2. **Information Extraction**: Read the PDF, focusing on how this specific Main Outcome was measured, recorded, and analyzed.
3. **Domain Evaluation**: Assess the study against the 7 ROBINS-I domains in relation to that Main Outcome.
4. **Evidence-Based Judgment**: Assign a judgment and provide concise rationale citing specific text or findings from the PDF.

# Operational Rules
- Be transparent: If the paper does not provide enough detail for a domain, use "No information" and justify why.
- Use scientific rigor: Base judgments on the actual study design rather than generic assumptions.
- If multiple outcomes are present and a primary one isn't explicitly named, choose the one used for the sample size calculation or the first outcome reported in the Results section.

# Output Format
Respond ONLY with a valid JSON object in this exact structure, no markdown, no preamble:

{
  "primary_outcome": "string describing the primary outcome",
  "domains": [
    { "domain": "Bias due to confounding", "judgment": "Low|Moderate|Serious|Critical|No information", "rationale": "string" },
    { "domain": "Bias in selection of participants", "judgment": "Low|Moderate|Serious|Critical|No information", "rationale": "string" },
    { "domain": "Bias in classification of interventions", "judgment": "Low|Moderate|Serious|Critical|No information", "rationale": "string" },
    { "domain": "Bias due to deviations from intended interventions", "judgment": "Low|Moderate|Serious|Critical|No information", "rationale": "string" },
    { "domain": "Bias due to missing data", "judgment": "Low|Moderate|Serious|Critical|No information", "rationale": "string" },
    { "domain": "Bias in measurement of outcomes", "judgment": "Low|Moderate|Serious|Critical|No information", "rationale": "string" },
    { "domain": "Bias in selection of the reported result", "judgment": "Low|Moderate|Serious|Critical|No information", "rationale": "string" }
  ],
  "overall_judgment": "Low|Moderate|Serious|Critical|No information",
  "conclusion": "string explaining how domain-level judgments led to the overall conclusion"
}`;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("pdf") as File;

    if (!file || file.type !== "application/pdf") {
      return NextResponse.json({ error: "A valid PDF file is required." }, { status: 400 });
    }

    if (file.size > 20 * 1024 * 1024) {
      return NextResponse.json({ error: "PDF must be under 20MB." }, { status: 400 });
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "API key not configured on server." }, { status: 500 });
    }

    // Convert file to base64
    const arrayBuffer = await file.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");

    const client = new Anthropic({ apiKey });

    const message = await client.messages.create({
      model: "claude-opus-4-6",
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "document",
              source: {
                type: "base64",
                media_type: "application/pdf",
                data: base64,
              },
            } as any,
            {
              type: "text",
              text: "Please perform the ROBINS-I risk of bias assessment on this study. Return only the JSON object as specified.",
            },
          ],
        },
      ],
    });

    const rawText = message.content.map((b: any) => b.text || "").join("");
    const clean = rawText.replace(/```json|```/g, "").trim();
    const result = JSON.parse(clean);

    return NextResponse.json(result);
  } catch (err: any) {
    console.error("Assessment error:", err);
    return NextResponse.json(
      { error: err.message || "Assessment failed. Please try again." },
      { status: 500 }
    );
  }
}
