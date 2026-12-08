export default async function handler(req, res) {
  // Ganti ini pake username & repo lu
  const GITHUB_USER = "adityaakbaral71-max";
  const GITHUB_REPO = "adit-tos-kenok";
  const TOKEN = process.env.GITHUB_TOKEN; 

  // Endpoint ini nembak ke Issue nomor 1 di repo lu
  const ISSUE_NUMBER = 1; 
  const url = `https://api.github.com/repos/${GITHUB_USER}/${GITHUB_REPO}/issues/${ISSUE_NUMBER}/comments`;

  const headers = {
    "Authorization": `Bearer ${TOKEN}`,
    "Accept": "application/vnd.github.v3+json",
    "Content-Type": "application/json"
  };

  // GET = Ambil pesan chat
  if (req.method === 'GET') {
    try {
      const response = await fetch(url, { headers });
      const data = await response.json();
      return res.status(200).json(data);
    } catch (err) {
      return res.status(500).json({ error: "Gagal ambil chat" });
    }
  }

  // POST = Kirim pesan chat
  if (req.method === 'POST') {
    try {
      const { sender, message } = req.body;
      const body = `**[${sender}]**: ${message}`;
      
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify({ body })
      });
      
      if (!response.ok) throw new Error("Gagal kirim");
      return res.status(200).json({ success: true });
    } catch (err) {
      return res.status(500).json({ error: "Gagal kirim chat" });
    }
  }

  res.status(405).json({ error: "Method not allowed" });
}
