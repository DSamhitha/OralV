// backend/src/routes/scans.js
const express = require('express');
const router = express.Router();           // <-- this line defines `router`

const { run, all } = require('../db');
const { authMiddleware, requireRole } = require('../auth');
const cloudinary = require('../cloudinary');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const ensureUploadsDir = require('../utils/ensureUploadsDir');

const UPLOADS_DIR = ensureUploadsDir(path.join(__dirname, '..', '..', 'uploads'));
const upload = multer({ dest: UPLOADS_DIR });

// POST /scans  (Technician only)
router.post(
  '/',
  authMiddleware,
  requireRole('Technician'),
  upload.single('image'),
  async (req, res) => {
    try {
      const { patientName, patientId, scanType, region } = req.body;
      if (!patientName || !patientId || !scanType || !region || !req.file) {
        if (req.file) fs.unlink(req.file.path, () => {});
        return res.status(400).json({ message: 'All fields and image are required' });
      }

      const filePath = req.file.path;
      const uploadResp = await cloudinary.uploader.upload(filePath, {
        folder: 'oralvis_scans',
        resource_type: 'image',
      });
      fs.unlink(filePath, () => {});

      const imageUrl = uploadResp.secure_url;
      const uploadDate = new Date().toISOString();

      const result = await run(
        `INSERT INTO scans (patientName, patientId, scanType, region, imageUrl, uploadDate, uploaderUserId)
         VALUES (?,?,?,?,?,?,?)`,
        [patientName, patientId, scanType, region, imageUrl, uploadDate, req.user.id]
      );

      res.status(201).json({
        id: result.id,
        patientName,
        patientId,
        scanType,
        region,
        imageUrl,
        uploadDate,
      });
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: 'Upload failed' });
    }
  }
);

// GET /scans  (Dentist only)
router.get('/', authMiddleware, requireRole('Dentist'), async (_req, res) => {
  try {
    const rows = await all('SELECT * FROM scans ORDER BY datetime(uploadDate) DESC');
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Failed to fetch scans' });
  }
});

module.exports = router;                  // <-- export the router
