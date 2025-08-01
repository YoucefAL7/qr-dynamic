const express = require('express');
const fs = require('fs');
const path = require('path');
const QRCode = require('qrcode');
const bodyParser = require('body-parser');
const { nanoid } = require('nanoid');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.json());
app.use(express.static('public'));

const dataFile = './data.json';
let qrData = fs.existsSync(dataFile) ? JSON.parse(fs.readFileSync(dataFile)) : {};

// Route: إعادة التوجيه
app.get('/qr/:id', (req, res) => {
  const id = req.params.id;
  const entry = qrData[id];
  if (entry) {
    res.redirect(entry.url);
  } else {
    res.status(404).send('QR Code not found');
  }
});

// Route: توليد QR جديد
app.post('/api/create', async (req, res) => {
  const { name, url } = req.body;
  const id = nanoid(6);

  qrData[id] = { name, url };
  fs.writeFileSync(dataFile, JSON.stringify(qrData, null, 2));

  const qrUrl = `${req.protocol}://${req.get('host')}/qr/${id}`;
  const qrImage = await QRCode.toDataURL(qrUrl);

  res.json({ id, name, url, qrUrl, qrImage });
});

// Route: تعديل رابط QR
app.post('/api/update/:id', (req, res) => {
  const id = req.params.id;
  const { url } = req.body;
  if (qrData[id]) {
    qrData[id].url = url;
    fs.writeFileSync(dataFile, JSON.stringify(qrData, null, 2));
    res.json({ success: true });
  } else {
    res.status(404).json({ error: 'QR not found' });
  }
});

// Route: استرجاع كل الأكواد
app.get('/api/list', (req, res) => {
  res.json(qrData);
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
