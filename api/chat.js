export default async function handler(req, res) {
  const GITHUB_USER = "adityaakbaral71-max";
  const GITHUB_REPO = "adit-tos-kenok";
  const TOKEN = process.env.GITHUB_TOKEN;
  const baseUrl = `https://api.github.com/repos/${GITHUB_USER}/${GITHUB_REPO}/issues`;

  const headers = {
    "Authorization": `Bearer ${TOKEN}`,
    "Accept": "application/vnd.github.v3+json",
    "Content-Type": "application/json"
  };

  // --- 1. BUAT ORDERAN BARU (POST /api/chat?action=order) ---
  if (req.method === 'POST' && req.query.action === 'order') {
    try {
      const { name, product, price } = req.body;
      const body = `**[ORDER BARU]**\nNama: ${name}\nProduk: ${product}\nHarga: ${price}\n\n---\n*(Silakan chat di sini untuk konfirmasi)*`;
      
      const response = await fetch(baseUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({ title: `[PENDING] ORDER: ${name}`, body })
      });
      const data = await response.json();
      return res.status(200).json({ issue_number: data.number });
    } catch (err) {
      return res.status(500).json({ error: "Gagal buat order" });
    }
  }

  // --- 2. AMBIL CHAT (GET /api/chat?issue=123) ---
  if (req.method === 'GET') {
    const issue = req.query.issue;
    if (!issue) return res.status(400).json({ error: "Issue number required" });
    
    try {
      const response = await fetch(`${baseUrl}/${issue}/comments`, { headers });
      const data = await response.json();
      return res.status(200).json(data);
    } catch (err) {
      return res.status(500).json({ error: "Gagal ambil chat" });
    }
  }

  // --- 3. KIRIM CHAT / GAMBAR (POST /api/chat) ---
  if (req.method === 'POST') {
    try {
      const { issue, sender, message, image } = req.body;
      let body = `**[${sender}]**: ${message || ""}`;
      
      // Kalo ada gambar, format jadi Markdown Image
      if (image) {
        body += `\n\n![Gambar](${image})`;
      }

      const response = await fetch(`${baseUrl}/${issue}/comments`, {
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

  // --- 4. GANTI STATUS ORDER (PATCH /api/chat) ---
  if (req.method === 'PATCH') {
    try {
      const { issue, status, name } = req.body;
      const response = await fetch(`${baseUrl}/${issue}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ title: `[${status}] ORDER: ${name}` })
      });
      return res.status(200).json({ success: true });
    } catch (err) {
      return res.status(500).json({ error: "Gagal update status" });
    }
  }

  res.status(405).json({ error: "Method not allowed" });
}
