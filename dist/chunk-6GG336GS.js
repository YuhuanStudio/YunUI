"use client";
import { CodeBlock } from './chunk-BE4QC2LT.js';
import { jsx } from 'react/jsx-runtime';

function snippets(baseUrl, model, apiKey, prompt) {
  const j = (s) => JSON.stringify(s);
  const sq = (s) => `'${s.replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`;
  const sh = (s) => s.replace(/'/g, "'\\''");
  return {
    python: `import openai

client = openai.OpenAI(
    base_url=${j(baseUrl)},
    api_key=${j(apiKey)}
)

response = client.chat.completions.create(
    model=${j(model)},
    messages=[{"role": "user", "content": ${j(prompt)}}]
)

print(response.choices[0].message.content)`,
    javascript: `import OpenAI from 'openai';

const client = new OpenAI({
  baseURL: ${sq(baseUrl)},
  apiKey: ${sq(apiKey)}
});

const response = await client.chat.completions.create({
  model: ${sq(model)},
  messages: [{ role: 'user', content: ${sq(prompt)} }]
});

console.log(response.choices[0].message.content);`,
    curl: `curl ${baseUrl}/chat/completions \\
  -H "Authorization: Bearer ${apiKey}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": ${sh(j(model))},
    "messages": [{"role": "user", "content": ${sh(j(prompt))}}]
  }'`
  };
}
function CodeDemo({
  baseUrl = "https://api.example.com/v1",
  model = "deepseek-r1",
  apiKeyPlaceholder = "your_api_key",
  prompt = "Hello!",
  labels,
  className
} = {}) {
  const code = snippets(baseUrl, model, apiKeyPlaceholder, prompt);
  const tabs = [
    { id: "python", label: labels?.python ?? "Python", code: code.python, language: "python" },
    { id: "javascript", label: labels?.javascript ?? "Node.js", code: code.javascript, language: "javascript" },
    { id: "curl", label: labels?.curl ?? "cURL", code: code.curl, language: "bash" }
  ];
  return /* @__PURE__ */ jsx("div", { className: className ?? "w-full max-w-2xl mx-auto", children: /* @__PURE__ */ jsx(CodeBlock, { code: code.python, tabs }) });
}

export { CodeDemo };
//# sourceMappingURL=chunk-6GG336GS.js.map
//# sourceMappingURL=chunk-6GG336GS.js.map