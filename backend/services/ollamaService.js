const axios = require('axios');

/**
 * Comprehensive cleanup function for reasoning model outputs
 * Strips thinking processes, reasoning chains, and meta-commentary
 */
function cleanReasoningModelOutput(text) {
  let cleaned = text;
  
  // Remove various thinking/reasoning patterns from different models
  
  // 1. Standard <think> tags (DeepSeek R1, Qwen-thinking models)
  cleaned = cleaned.replace(/<think>[\s\S]*?<\/think>/g, '');
  
  // 2. Reasoning blocks with different markers
  cleaned = cleaned.replace(/<thinking>[\s\S]*?<\/thinking>/g, '');
  cleaned = cleaned.replace(/<reasoning>[\s\S]*?<\/reasoning>/g, '');
  cleaned = cleaned.replace(/<analysis>[\s\S]*?<\/analysis>/g, '');
  
  // 3. Chain-of-thought patterns (step-by-step reasoning)
  cleaned = cleaned.replace(/^(Step \d+:|First,|Second,|Third,|Next,|Finally,)[\s\S]*?(?=\n\n|\n[A-Z]|$)/gm, '');
  
  // 4. Meta-commentary about the task
  cleaned = cleaned.replace(/^(I need to|Let me|I should|I will|I'll|The user|Looking at)[\s\S]*?(?=\n\n|\n[A-Z]|$)/gm, '');
  
  // 5. Self-referential thinking
  cleaned = cleaned.replace(/^(Hmm,|Well,|So,|Now,|Actually,|However,)[\s\S]*?(?=\n\n|\n[A-Z]|$)/gm, '');
  
  // 6. Explicit reasoning markers
  cleaned = cleaned.replace(/\*\*Thinking:\*\*[\s\S]*?(?=\*\*|$)/g, '');
  cleaned = cleaned.replace(/\*\*Analysis:\*\*[\s\S]*?(?=\*\*|$)/g, '');
  cleaned = cleaned.replace(/\*\*Reasoning:\*\*[\s\S]*?(?=\*\*|$)/g, '');
  
  // 7. Remove markdown-style thinking blocks
  cleaned = cleaned.replace(/```thinking[\s\S]*?```/g, '');
  cleaned = cleaned.replace(/```reasoning[\s\S]*?```/g, '');
  
  // 8. Remove lines that start with reasoning indicators
  cleaned = cleaned.replace(/^(Reasoning:|Analysis:|Thinking:|Let's think:|To solve this:).*$/gm, '');
  
  // 9. Remove parenthetical thinking
  cleaned = cleaned.replace(/\(thinking:[\s\S]*?\)/g, '');
  cleaned = cleaned.replace(/\(reasoning:[\s\S]*?\)/g, '');
  
  // 10. Clean up multiple newlines and whitespace
  cleaned = cleaned.replace(/\n\s*\n\s*\n/g, '\n\n');
  cleaned = cleaned.replace(/^\s+|\s+$/g, '');
  
  // 11. Remove empty lines at start/end
  cleaned = cleaned.replace(/^\n+|\n+$/g, '');
  
  // 12. Advanced reasoning pattern removal
  const reasoningStarters = [
    'The user wants me to',
    'I need to analyze',
    'Let me break this down',
    'Looking at this',
    'Based on the',
    'Given that',
    'Since the user',
    'Here is a',
    'Here\'s a',
    'I\'ll analyze',
    'To analyze this',
    'The article discusses'
  ];
  
  for (const starter of reasoningStarters) {
    if (cleaned.toLowerCase().startsWith(starter.toLowerCase())) {
      // Try to find where the actual summary starts
      const lines = cleaned.split('\n');
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (line && !line.toLowerCase().includes('user') && !line.toLowerCase().includes('analyze') && !line.toLowerCase().includes('need to')) {
          cleaned = lines.slice(i).join('\n');
          break;
        }
      }
    }
  }
  
  // 13. Remove common reasoning artifacts
  cleaned = cleaned.replace(/^(Summary:|Here is the summary:|The summary is:)/gmi, '');
  cleaned = cleaned.replace(/^(Article summary:|News summary:)/gmi, '');
  
  // 14. Clean up any remaining XML-style tags
  cleaned = cleaned.replace(/<[^>]+>[\s\S]*?<\/[^>]+>/g, '');
  
  // 15. Remove any lines that are purely meta-commentary
  const lines = cleaned.split('\n');
  const filteredLines = lines.filter(line => {
    const lowerLine = line.toLowerCase().trim();
    return !(
      lowerLine.includes('i need to') ||
      lowerLine.includes('let me') ||
      lowerLine.includes('the user') ||
      lowerLine.includes('i should') ||
      lowerLine.includes('looking at') ||
      lowerLine.includes('analyzing') ||
      lowerLine.startsWith('however,') ||
      lowerLine.startsWith('so,') ||
      lowerLine.startsWith('well,') ||
      lowerLine.length < 10
    );
  });
  
  cleaned = filteredLines.join('\n');
  
  // 16. Final cleanup
  cleaned = cleaned.replace(/^\s*\n+/, ''); // Remove leading newlines
  cleaned = cleaned.replace(/\n+\s*$/, ''); // Remove trailing newlines
  cleaned = cleaned.trim();
  
  return cleaned;
}

async function summarizeText(text, ollamaHost, model = 'llama2', contextWindow = 8192, temperature = 0.2) {
  try {
    const response = await axios.post(`${ollamaHost}/api/generate`, {
      model: model,
      prompt: `Article: ${text}\n\nWrite a 3-sentence summary of the key facts from this article:`,
      stream: false,
      options: {
        temperature: temperature,
        num_predict: Math.min(200, Math.floor(contextWindow * 0.1)), // 10% of context for response
        num_ctx: contextWindow
      }
    });
    
    let summary = response.data.response || text.substring(0, 200) + '...';
    
    // Comprehensive cleanup for reasoning models
    summary = cleanReasoningModelOutput(summary);
    
    // If the model output is still problematic, extract only clean sentences
    if (summary.includes('I don\'t see') || summary.includes('Please share') || summary.includes('user wants') || summary.length < 50) {
      return text.substring(0, 200) + '...';
    }
    
    return summary.trim();
  } catch (error) {
    console.error('Ollama summarization error:', error);
    // Fallback to truncated text if Ollama fails
    return text.substring(0, 200) + '...';
  }
}

async function testOllamaConnection(ollamaHost) {
  try {
    const response = await axios.get(`${ollamaHost}/api/tags`);
    return response.status === 200;
  } catch (error) {
    return false;
  }
}

async function getAvailableModels(ollamaHost) {
  try {
    const response = await axios.get(`${ollamaHost}/api/tags`);
    return response.data.models || [];
  } catch (error) {
    console.error('Failed to fetch Ollama models:', error);
    return [];
  }
}

async function assessRelevanceAndImportance(title, content, ollamaHost, model = 'llama2', contextWindow = 8192, temperature = 0.2) {
  try {
    const response = await axios.post(`${ollamaHost}/api/generate`, {
      model: model,
      prompt: `Rate this article: relevance to AI/tech (1-10) and importance/impact (1-10). Respond with only two numbers separated by space:

${title}
${content}

Format: [relevance] [importance]`,
      stream: false,
      options: {
        temperature: Math.max(0.1, temperature * 0.5), // Use lower temperature for scoring
        num_predict: 20,
        num_ctx: contextWindow
      }
    });
    
    let scoreText = response.data.response?.trim() || '5 5';
    
    // Clean up thinking model output
    scoreText = cleanReasoningModelOutput(scoreText);
    
    // Extract numbers from the response
    const numbers = scoreText.match(/\d+/g) || ['5', '5'];
    const relevance = Math.min(10, Math.max(1, parseInt(numbers[0]) || 5));
    const importance = Math.min(10, Math.max(1, parseInt(numbers[1]) || parseInt(numbers[0]) || 5));
    
    return { relevance, importance };
  } catch (error) {
    console.error('Ollama assessment error:', error);
    return { relevance: 5, importance: 5 };
  }
}

module.exports = { summarizeText, testOllamaConnection, getAvailableModels, assessRelevanceAndImportance };
