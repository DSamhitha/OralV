import React, { useEffect, useState } from 'react';
import api from '../api';
import { jsPDF } from 'jspdf';

// Helper to embed the Cloudinary image into the PDF (handles CORS via canvas)
async function imageUrlToDataUrl(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = function () {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      try {
        resolve(canvas.toDataURL('image/jpeg', 0.92));
      } catch (e) {
        reject(e);
      }
    };
    img.onerror = reject;
    img.src = url;
  });
}

function ScanCard({ scan }) {
  const downloadPdf = async () => {
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text('OralVis – Scan Report', 14, 18);

    doc.setFontSize(12);
    const lines = [
      `Patient Name: ${scan.patientName}`,
      `Patient ID: ${scan.patientId}`,
      `Scan Type: ${scan.scanType}`,
      `Region: ${scan.region}`,
      `Upload Date: ${new Date(scan.uploadDate).toLocaleString()}`
    ];
    lines.forEach((t, i) => doc.text(t, 14, 30 + i * 7));

    try {
      const dataUrl = await imageUrlToDataUrl(scan.imageUrl);
      const imgWidth = 180; // keep aspect roughly by height 110–130
      doc.addImage(dataUrl, 'JPEG', 14, 70, imgWidth, 110);
    } catch {
      doc.text('(Image could not be embedded due to CORS; open link below)', 14, 70);
      doc.textWithLink('Open image', 14, 80, { url: scan.imageUrl });
    }

    doc.save(`Scan_${scan.patientId}_${scan.id}.pdf`);
  };

  return (
    <div className="card">
      <img
        className="scan-thumb"
        src={scan.imageUrl}
        alt={`${scan.patientName} ${scan.region}`}
      />
      <div style={{ marginTop: 10 }}>
        <div>
          <strong>{scan.patientName}</strong> ·{' '}
          <span className="small">{scan.patientId}</span>
        </div>
        <div className="small">
          {scan.scanType} · {scan.region}
        </div>
        <div className="small">
          Uploaded: {new Date(scan.uploadDate).toLocaleString()}
        </div>
      </div>
      <div className="row" style={{ marginTop: 10 }}>
        <a className="button" href={scan.imageUrl} target="_blank" rel="noreferrer">
          View Full Image
        </a>
        <button className="button" onClick={downloadPdf}>
          Download PDF
        </button>
      </div>
    </div>
  );
}

export default function Dentist() {
  const [scans, setScans] = useState([]);
  const [msg, setMsg] = useState('Loading scans...');

  useEffect(() => {
    let mounted = true;
    api
      .get('/scans')
      .then(({ data }) => {
        if (mounted) {
          setScans(data);
          setMsg(data.length ? '' : 'No scans yet.');
        }
      })
      .catch(() => setMsg('Failed to load scans'));
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div>
      <h2>Dentist – Scan Viewer</h2>
      {msg && <p className="small">{msg}</p>}
      <div className="grid">
        {scans.map((s) => (
          <ScanCard key={s.id} scan={s} />
        ))}
      </div>
    </div>
  );
}
