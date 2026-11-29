require('dotenv').config();
// Some ISP/router DNS servers refuse SRV lookups needed by mongodb+srv:// URIs.
require('dns').setServers(['8.8.8.8', '1.1.1.1']);
const app = require('./app');
const connectDB = require('./config/db');

if (!process.env.JWT_SECRET || !process.env.MONGO_URI) {
  console.error('Missing MONGO_URI or JWT_SECRET. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

const PORT = process.env.PORT || 5000;
connectDB().then(() => app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`)));
