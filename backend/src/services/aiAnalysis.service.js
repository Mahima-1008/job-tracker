import { z } from 'zod';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

const stringListSchema = z
  .array(z.string().trim().min(1))
  .max(40)
  .transform((items) => [...new Set(items)]);

export const extractedSkillsSchema = z.object({
  technicalSkills: stringListSchema,
  softSkills: stringListSchema,
  requiredExperience: stringListSchema,
  educationRequirements: stringListSchema,
  responsibilities: stringListSchema,
  keywords: stringListSchema,
});

const SYSTEM_PROMPT = `You are an expert technical recruiter and job description parser.
Extract ONLY information explicitly present in the provided job description. Do not invent or fabricate skills.
Return ONLY valid JSON matching this exact structure (each key must be an array of strings, empty array [] if not mentioned):
{
  "technicalSkills": [],
  "softSkills": [],
  "requiredExperience": [],
  "educationRequirements": [],
  "responsibilities": [],
  "keywords": []
}`;

function stripMarkdownFences(rawText) {
  return rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

async function callGemini(jobDescription, signal) {
  const model = env.AI_MODEL || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(env.AI_API_KEY)}`;

  const response = await fetch(url, {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: 'user', parts: [{ text: jobDescription }] }],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    throw new ApiError(502, `AI provider returned status ${response.status}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text || typeof text !== 'string') {
    throw new ApiError(502, 'AI provider returned an empty response');
  }
  return text;
}

async function callOpenAI(jobDescription, signal) {
  const model = env.AI_MODEL || 'gpt-4o-mini';

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    signal,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env.AI_API_KEY}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.1,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: jobDescription },
      ],
    }),
  });

  if (!response.ok) {
    throw new ApiError(502, `AI provider returned status ${response.status}`);
  }

  const data = await response.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text || typeof text !== 'string') {
    throw new ApiError(502, 'AI provider returned an empty response');
  }
  return text;
}

/**
 * Validates and parses raw AI JSON text without fabricating missing fields.
 */
export function parseAndValidateAiResponse(rawText) {
  let parsedJson;
  try {
    parsedJson = JSON.parse(stripMarkdownFences(rawText));
  } catch {
    throw new ApiError(502, 'AI returned malformed JSON. Please try again.');
  }

  const validated = extractedSkillsSchema.safeParse(parsedJson);
  if (!validated.success) {
    throw new ApiError(
      502,
      'AI response did not match the expected skill structure. Please try again.'
    );
  }

  return validated.data;
}

/**
 * Analyzes a job description via the configured backend AI provider.
 */
export async function analyzeJobDescription(jobDescription) {
  if (!env.AI_API_KEY) {
    throw new ApiError(
      503,
      'AI analysis service is not configured. Please set AI_API_KEY on the backend.'
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);

  try {
    const rawText =
      env.AI_PROVIDER === 'openai'
        ? await callOpenAI(jobDescription, controller.signal)
        : await callGemini(jobDescription, controller.signal);

    return parseAndValidateAiResponse(rawText);
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err?.name === 'AbortError') {
      throw new ApiError(504, 'AI analysis timed out. Please try again.');
    }
    throw new ApiError(502, 'Failed to contact AI analysis service. Please try again.');
  } finally {
    clearTimeout(timeout);
  }
}
