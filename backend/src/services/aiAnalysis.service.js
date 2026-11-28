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

export const resumeMatchSchema = z.object({
  matchScore: z.coerce.number().min(0).max(100).transform((n) => Math.round(n)),
  matchedSkills: stringListSchema,
  missingSkills: stringListSchema,
  relevantExperience: stringListSchema,
  improvementSuggestions: stringListSchema,
  keywordSuggestions: stringListSchema,
});

export const RESUME_MATCH_DISCLAIMER =
  'This match score is an AI-generated estimate based on text similarity and skill overlap — not a hiring prediction or guarantee.';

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

const RESUME_MATCH_PROMPT = `You are an expert technical recruiter comparing a candidate's resume against a job description.
Base your comparison ONLY on the provided resume text and job description. Do not fabricate skills or experience.
Return ONLY valid JSON matching this exact structure:
{
  "matchScore": 0,
  "matchedSkills": [],
  "missingSkills": [],
  "relevantExperience": [],
  "improvementSuggestions": [],
  "keywordSuggestions": []
}
Rules:
- matchScore must be an integer between 0 and 100 estimating alignment.
- matchedSkills: skills present in both the resume and job description.
- missingSkills: skills requested in the job description not found in the resume.
- relevantExperience: concise bullet points summarizing matching experience from the resume.
- improvementSuggestions: actionable suggestions to tailor the resume honestly.
- keywordSuggestions: important job description keywords missing from the resume.`;

function stripMarkdownFences(rawText) {
  return rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

async function callGemini(userPrompt, signal, systemPrompt = SYSTEM_PROMPT) {
  const model = env.AI_MODEL || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(env.AI_API_KEY)}`;

  const response = await fetch(url, {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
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

async function callOpenAI(userPrompt, signal, systemPrompt = SYSTEM_PROMPT) {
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
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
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
 * Validates and parses raw AI JSON text for resume-to-job matching.
 */
export function parseAndValidateResumeMatchResponse(rawText) {
  let parsedJson;
  try {
    parsedJson = JSON.parse(stripMarkdownFences(rawText));
  } catch {
    throw new ApiError(502, 'AI returned malformed JSON. Please try again.');
  }

  const validated = resumeMatchSchema.safeParse(parsedJson);
  if (!validated.success) {
    throw new ApiError(
      502,
      'AI response did not match the expected match structure. Please try again.'
    );
  }

  return {
    ...validated.data,
    disclaimer: RESUME_MATCH_DISCLAIMER,
  };
}

async function runAiPrompt({ systemPrompt, userPrompt }) {
  if (!env.AI_API_KEY) {
    throw new ApiError(
      503,
      'AI analysis service is not configured. Please set AI_API_KEY on the backend.'
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);

  try {
    return env.AI_PROVIDER === 'openai'
      ? await callOpenAI(userPrompt, controller.signal, systemPrompt)
      : await callGemini(userPrompt, controller.signal, systemPrompt);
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

/**
 * Analyzes a job description via the configured backend AI provider.
 */
export async function analyzeJobDescription(jobDescription) {
  const rawText = await runAiPrompt({
    systemPrompt: SYSTEM_PROMPT,
    userPrompt: jobDescription,
  });
  return parseAndValidateAiResponse(rawText);
}

/**
 * Compares extracted resume text against a job description via the backend AI provider.
 */
export async function analyzeResumeMatch({ resumeText, jobDescription }) {
  const userPrompt = `RESUME TEXT:\n${resumeText}\n\nJOB DESCRIPTION:\n${jobDescription}`;
  const rawText = await runAiPrompt({
    systemPrompt: RESUME_MATCH_PROMPT,
    userPrompt,
  });
  return parseAndValidateResumeMatchResponse(rawText);
}
