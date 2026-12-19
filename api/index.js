export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Only POST allowed' });
  }
  try {
    const { image, prompt, apiKey } = req.body;
    const isVertexKey = apiKey.startsWith('AQ.');
    const dot = String.fromCharCode(46);
    const url = isVertexKey
      ? 'https://aiplatform' + dot + 'googleapis' + dot + 'com/v1/publishers/google/models/gemini-2.5-flash:generateContent'
      : 'https://generativelanguage' + dot + 'googleapis' + dot + 'com/v1beta/models/gemini-2.5-flash:generateContent?key=' + apiKey;

    const headers = { 'Content-Type': 'application/json' };
    if (isVertexKey) headers['x-goog-api-key'] = apiKey;

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        contents: [{
          role: 'user',
          parts: [
            { text: prompt },
            { inlineData: { mimeType: 'image/jpeg', data: image } }
          ]
        }]
      })
    });
}
    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || 'API Error' });
    }
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Пустой ответ';
    return res.status(200).json({ text });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
