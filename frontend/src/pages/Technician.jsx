import React, { useState } from 'react';
import api from '../api';

export default function Technician() {
  const [form, setForm] = useState({
    patientName: '',
    patientId: '',
    scanType: 'RGB',
    region: 'Frontal',
  });
  const [image, setImage] = useState(null);
  const [msg, setMsg] = useState('');

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setMsg('Uploading...');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (image) fd.append('image', image);

      const { data } = await api.post('/scans', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setMsg('Upload success! Created scan #' + data.id);
      setForm({
        patientName: '',
        patientId: '',
        scanType: 'RGB',
        region: 'Frontal',
      });
      setImage(null);
    } catch (e2) {
      setMsg('Upload failed. ' + (e2.response?.data?.message || ''));
    }
  };

  return (
    <div className="card">
      <h2>Technician – Upload Scan</h2>
      <p className="small">{msg}</p>
      <form onSubmit={submit}>
        <div className="row" style={{ gap: 20 }}>
          <div style={{ flex: 1 }}>
            <label>Patient Name</label>
            <input
              className="input"
              name="patientName"
              value={form.patientName}
              onChange={handleChange}
              placeholder="Jane Doe"
              required
            />
          </div>
          <div style={{ flex: 1 }}>
            <label>Patient ID</label>
            <input
              className="input"
              name="patientId"
              value={form.patientId}
              onChange={handleChange}
              placeholder="UH1234"
              required
            />
          </div>
        </div>

        <div className="row" style={{ gap: 20 }}>
          <div style={{ flex: 1 }}>
            <label>Scan Type</label>
            <select
              name="scanType"
              value={form.scanType}
              onChange={handleChange}
            >
              <option>RGB</option>
            </select>
          </div>
          <div style={{ flex: 1 }}>
            <label>Region</label>
            <select name="region" value={form.region} onChange={handleChange}>
              <option>Frontal</option>
              <option>Upper Arch</option>
              <option>Lower Arch</option>
            </select>
          </div>
        </div>

        <label>Scan Image (JPG/PNG)</label>
        <input
          className="input"
          type="file"
          accept="image/*"
          onChange={(e) => setImage(e.target.files?.[0] || null)}
          required
        />

        <button className="button" type="submit">
          Upload
        </button>
      </form>
    </div>
  );
}
