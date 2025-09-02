import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';


export default function Login() {
const [email, setEmail] = useState('tech@oralvis.com');
const [password, setPassword] = useState('tech1234');
const [msg, setMsg] = useState('Use seeded accounts: tech@oralvis.com/tech1234 or dentist@oralvis.com/dent1234');
const navigate = useNavigate();


const onSubmit = async (e) => {
e.preventDefault();
setMsg('Signing in...');
try {
const { data } = await api.post('/auth/login', { email, password });
localStorage.setItem('token', data.token);
localStorage.setItem('role', data.role);
localStorage.setItem('email', data.email);
setMsg('Success!');
navigate(data.role === 'Technician' ? '/tech' : '/dentist');
} catch (e) {
setMsg('Login failed. Check credentials.');
}
};


return (
<div className="card" style={{ maxWidth: 420, margin: '0 auto' }}>
<h2>Login</h2>
<p className="small">{msg}</p>
<form onSubmit={onSubmit}>
<label>Email</label>
<input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
<label>Password</label>
<input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
<button className="button" type="submit">Sign in</button>
</form>
</div>
);
}