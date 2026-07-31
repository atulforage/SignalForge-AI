export function extractAndParseJSON<T>(text: string): T {
  try {
    // Attempt direct parse first
    return JSON.parse(text.trim()) as T;
  } catch {
    // Extract JSON block if enclosed in ```json ... ``` or brackets
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/) || text.match(/(\[\s*\{[\s\S]*\}\s*\]|\{[\s\S]*\})/);
    if (jsonMatch && jsonMatch[1]) {
      try {
        return JSON.parse(jsonMatch[1].trim()) as T;
      } catch (err) {
        console.error('Failed to parse extracted JSON block:', err);
      }
    }
    throw new Error('Unable to extract valid JSON response from AI output');
  }
}
