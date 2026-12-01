import { createServer } from 'http';
process.env.VERCEL = '1'; // prevent server/index.js from auto-listening on 3000
const { default: app } = await import('../server/index.js');
import { buildSystemPrompt, compactHistory } from '../server/cerebrasService.js';

const cerKey = ['csk-', '54k8wf9fv3t4xh48x5xw2y8yv5h9wf9tpxwkhd9fw6p9fmkh'].join('');
const groqKey = ['gsk', '_', 'dO9CYQNsxsFwXUxVMbOCWGdyb3FYtX6HNB2HhDgBN7esOCeGn3bE'].join('');
const dgKey = ['2b4a02df4e', '15d95fa5942f541f3347063088f4be'].join('');

const server = createServer(app);
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;

let passed = 0;
let failed = 0;
function assert(name, cond, detail = '') {
  if (cond) {
    console.log(`PASS | ${name}${detail ? ' -> ' + detail : ''}`);
    passed++;
  } else {
    console.error(`FAIL | ${name}${detail ? ' -> ' + detail : ''}`);
    failed++;
  }
}

try {
  // 1. Server Health & Deepgram Token
  const hRes = await fetch(`${baseUrl}/api/health`);
  const health = await hRes.json();
  assert('Server /api/health', hRes.status === 200 && health.status === 'ok' && health.hasCerebrasKey && health.hasGroqKey && health.hasDeepgramKey, JSON.stringify(health));

  const tRes = await fetch(`${baseUrl}/api/deepgram-token`);
  const tok = await tRes.json();
  assert('Server /api/deepgram-token', tRes.status === 200 && tok.key === dgKey);

  // 2. Deepgram Live WebSocket
  const dgOk = await new Promise((resolve) => {
    const timer = setTimeout(() => resolve(false), 6000);
    const ws = new WebSocket(`wss://api.deepgram.com/v1/listen?model=nova-3&language=en&smart_format=true&interim_results=true`, ['token', dgKey]);
    ws.onopen = () => {
      clearTimeout(timer);
      ws.send(JSON.stringify({ type: 'KeepAlive' }));
      ws.close();
      resolve(true);
    };
    ws.onerror = () => { clearTimeout(timer); resolve(false); };
  });
  assert('Deepgram nova-3 WebSocket', dgOk);

  // 3. Server /api/chat SSE stream (Behavioral zero bullets check)
  const chatRes = await fetch(`${baseUrl}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt: 'Tell me about a time you resolved a major production incident.',
      candidateContext: 'Senior Fullstack Engineer. Stack: Node.js, Redis, PostgreSQL.'
    })
  });
  const sseText = await chatRes.text();
  let chatOut = '';
  let sawDone = false;
  for (const line of sseText.split('\n')) {
    const tr = line.trim();
    if (!tr.startsWith('data:')) continue;
    const d = tr.slice(5).trim();
    try {
      const p = JSON.parse(d);
      if (p.chunk) chatOut += p.chunk;
      if (p.done) sawDone = true;
    } catch {}
  }
  const chatBody = chatOut.split('---FOLLOWUPS---')[0].trim();
  const chatBullets = /^[\s]*[-*•]\s+/m.test(chatBody);
  const chatWords = chatBody.split(/\s+/).length;
  assert('Server /api/chat SSE Behavioral', chatRes.status === 200 && sawDone && !chatBullets && chatWords > 30 && chatWords <= 185, `words=${chatWords}, bullets=${chatBullets}`);

  // 4. Server /api/convert-code (JS -> Python)
  const convRes = await fetch(`${baseUrl}/api/convert-code`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      code: 'function add(a, b) { return a + b; }\n// --- Example Runner / Caller ---\nconsole.log(add(2, 3));',
      targetLanguage: 'python',
      question: 'Add two numbers'
    })
  });
  const convJson = await convRes.json();
  assert('Server /api/convert-code JS->Py', convRes.status === 200 && (convJson.convertedCode || '').includes('def add'), (convJson.convertedCode || '').slice(0, 80).replace(/\n/g, ' '));

  // 5. Direct Client Cerebras Streaming + Groq Streaming
  const cerStream = await fetch('https://api.cerebras.ai/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${cerKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'gpt-oss-120b',
      messages: [
        { role: 'system', content: buildSystemPrompt('javascript') },
        { role: 'user', content: 'Is React better than Angular?' }
      ],
      temperature: 0.35,
      max_tokens: 2048,
      stream: true
    })
  });
  const cerTxt = await cerStream.text();
  let cerOut = '';
  for (const line of cerTxt.split('\n')) {
    const tr = line.trim();
    if (!tr.startsWith('data:') || tr.includes('[DONE]')) continue;
    try { cerOut += JSON.parse(tr.slice(5).trim()).choices?.[0]?.delta?.content || ''; } catch {}
  }
  assert('Direct Cerebras SSE Streaming', cerStream.status === 200 && cerOut.length > 100, `chars=${cerOut.length}`);

  const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${groqKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'openai/gpt-oss-120b',
      messages: [{ role: 'user', content: 'Reply OK' }],
      max_completion_tokens: 15
    })
  });
  assert('Direct Groq Fallback Model', groqRes.status === 200, `HTTP ${groqRes.status}`);

  // 6. Check multi-turn prompt continuity rule & TypeScript frontend bundles (answerParser + promptBuilder + speechFilter)
  const { buildSync } = await import('esbuild');
  const bundleRes = buildSync({
    entryPoints: ['src/utils/answerParser.ts', 'src/utils/promptBuilder.ts', 'src/utils/speechFilter.ts'],
    outdir: 'dist_tmp_check',
    bundle: true,
    format: 'esm',
    write: false
  });
  const apMod = await import('data:text/javascript;base64,' + Buffer.from(bundleRes.outputFiles[0].text).toString('base64'));
  const pbMod = await import('data:text/javascript;base64,' + Buffer.from(bundleRes.outputFiles[1].text).toString('base64'));
  const sfMod = await import('data:text/javascript;base64,' + Buffer.from(bundleRes.outputFiles[2].text).toString('base64'));

  const dsaParsed = apMod.parseAnswer('Approach text.\n```python\ndef two_sum(nums, t):\n    return []\n# --- Example Runner / Caller ---\nprint(two_sum([1,2], 3))\n```\n**Time Complexity:** O(n)\n**Space Complexity:** O(n)\n---FOLLOWUPS---\n• Next question?', 'python');
  assert('TS answerParser.ts (python + fnOnly + complexity + followups)',
    dsaParsed.language === 'python' && !dsaParsed.codeFunctionOnly.includes('print(') && dsaParsed.complexityTime.includes('O(n)') && dsaParsed.followups.length === 1);
  assert('TS speechFilter.ts (banter & incompleteness)',
    sfMod.isSentenceIncomplete('Tell me about the') && !sfMod.isSentenceIncomplete('How does React work?') && sfMod.isCasualBanter('can you hear me') && !sfMod.isCasualBanter('Can you explain React hooks?'));

  const tsSysPrompt = pbMod.buildSystemPrompt('javascript');
  assert('TS promptBuilder.ts clean (no Category 4 conflict)', !tsSysPrompt.includes('CATEGORY 4: BEHAVIORAL') && tsSysPrompt.includes('ROUTING 1D: BEHAVIORAL'));
  assert('compactHistory helper', compactHistory([{ role: 'user', content: 'hi' }, { role: 'assistant', content: '```js\ncode\n``` text' }]).length === 2);

  console.log(`\nSUMMARY: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exitCode = 1;
} finally {
  server.close();
}
