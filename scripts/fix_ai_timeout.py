with open('src/services/aiService.js', 'r', encoding='utf-8') as f:
    text = f.read()

timeout_helper = """
const fetchWithTimeout = async (url, options = {}, timeoutMs = 7000) => {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(id);
    return response;
  } catch (error) {
    clearTimeout(id);
    throw error;
  }
};
"""

if 'fetchWithTimeout' not in text:
    text = timeout_helper + text
    text = text.replace('await fetch("https://api.groq.com/openai/v1/chat/completions"', 'await fetchWithTimeout("https://api.groq.com/openai/v1/chat/completions"')
    text = text.replace('await fetch(`https://generativelanguage.googleapis.com', 'await fetchWithTimeout(`https://generativelanguage.googleapis.com')
    text = text.replace('await fetch("https://openrouter.ai/api/v1/chat/completions"', 'await fetchWithTimeout("https://openrouter.ai/api/v1/chat/completions"')
    
    with open('src/services/aiService.js', 'w', encoding='utf-8') as f:
        f.write(text)
    print("Successfully added fetchWithTimeout to aiService!")
else:
    print("fetchWithTimeout already present")
