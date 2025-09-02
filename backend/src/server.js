require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { init } = require('./db');


const app = express();


const FRONTEND_URL = process.env.FRONTEND_URL || '*';
app.use(cors({ origin: FRONTEND_URL, credentials: true }));
app.use(express.json());


// Routes
app.use('/auth', require('./routes/auth'));
app.use('/scans', require('./routes/scans'));


// Health check
app.get('/', (_req, res) => res.json({ ok: true, service: 'oralvis-backend' }));


const PORT = process.env.PORT || 5000;


init().then(() => {
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
});