export default async function handler(req, res) {
  // CORS 설정 - GitHub Pages에서 호출 허용
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { system, user, max_tokens } = req.body;

    if (!user) {
      return res.status(400).json({ error: '메시지가 없습니다' });
    }

    // Vercel 환경변수에서 API Key 가져오기 (외부 노출 없음)
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'API Key가 설정되지 않았습니다' });
    }

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: max_tokens || 900,
        system: system || '당신은 한국 고등학생 진학용 과제탐구를 돕는 AI 길잡이입니다. 반드시 한국어로 답변하세요.',
        messages: [{ role: 'user', content: user }],
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      return res.status(response.status).json({ 
        error: error.error?.message || 'Claude API 오류' 
      });
    }

    const data = await response.json();
    const text = data.content?.[0]?.text || '';
    
    return res.status(200).json({ text });

  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({ error: '서버 오류가 발생했습니다' });
  }
}
