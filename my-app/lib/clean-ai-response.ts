export function cleanAIResponse(response: string): string {
  if (!response) {
    return "";
  }

  const withoutThinkBlocks = response.replace(/<think>[\s\S]*?<\/think>/gi, " ");
  const withoutLeftoverTags = withoutThinkBlocks.replace(/<\/?think>/gi, " ");

  return withoutLeftoverTags.replace(/\s+/g, " ").trim();
}
