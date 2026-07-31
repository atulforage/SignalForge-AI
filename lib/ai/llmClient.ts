/**
 * llmClient.ts — Re-export wrapper for briefService compatibility
 */
import { generateLLMCompletion } from './llm';
import { SYSTEM_PROMPTS } from './prompts';

/**
 * generateLLMResponse — simple wrapper used by briefService and other services
 * that need system + user prompt structure.
 */
export async function generateLLMResponse(
  systemPrompt: string,
  userPrompt: string,
  temperature: number = 0.2
): Promise<string> {
  const result = await generateLLMCompletion(userPrompt, systemPrompt, temperature);
  return result.text;
}

export { generateLLMCompletion };
export { SYSTEM_PROMPTS };
