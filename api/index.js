export default async function handler(req, res) {
  try {
    const { image, prompt, apiKey } = req.body;
    const d = String.fromCharCode(46);
    const gl = 'https://generativelanguage' + d + 'googleapis' + d + 'com';
    const ap = 'https://aiplatform' + d + 'googleapis' + d + 'com';

    const attempts = [
      { url: gl + '/v1beta/models/gemini-2.5-flash:generateContent', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey } },
      { url: gl + '/v1beta/models/gemini-2.5-flash:generateContent?key=' + apiKey, headers: { 'Content-Type': 'application/json' } },
      { url: gl + '/v1beta/models/gemini-2.5-flash-lite:generateContent?key=' + apiKey, headers: { 'Content-Type': 'application/json' } },
      { url: ap + '/v1beta1/publishers/google/models/gemini-2.5-flash:generateContent?key=' + apiKey, headers: { 'Content-Type': 'application/json' } }
    ];

    const body = JSON.stringify({
      contents: [{ parts: [{ text: prompt }, { inlineData: { mimeType: 'image/jpeg', data: image } }] }]
    });

    let lastErr = 'No response';
    let lastStatus = 500;

    for (const a of attempts) {
      const r = await fetch(a.url, { method: 'POST', headers: a.headers, body });
      const data = await r.json();
      if (r.ok) {
        return res.status(200).json({ text: data.candidates?.[0]?.content?.parts?.[0]?.text || 'Empty' });
      }
      lastStatus = r.status;
      lastErr = data.error?.message || JSON.stringify(data);
    }

    return res.status(lastStatus).json({ error: lastErr });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
