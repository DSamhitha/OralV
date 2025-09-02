import React from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Technician from './pages/Technician.jsx';
import Dentist from './pages/Dentist.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';


function Header() {
const navigate = useNavigate();
const role = localStorage.getItem('role');
const email = localStorage.getItem('email');
const logout = () => {
localStorage.clear();
navigate('/login');
};
return (
<div className="header">
<div className="row">
<strong>OralVis Healthcare</strong>
<nav style={{ marginLeft: 16, display: 'flex', gap: 10 }}>
<Link className="link" to="/login">Login</Link>
<Link className="link" to="/tech">Technician</Link>
<Link className="link" to="/dentist">Dentist</Link>
</nav>
</div>
<div className="row small">
{role ? (<>
<span>{email} · {role}</span>
<button className="button" style={{ marginLeft: 10, background:'#ef4444' }} onClick={logout}>Logout</button>
</>) : <span>Not signed in</span>}
</div>
</div>
);
}


export default function App() {
return (
<>
<Header />
<div className="container">
<Routes>
<Route path="/" element={<Login />} />
<Route path="/login" element={<Login />} />
<Route path="/tech" element={<ProtectedRoute role="Technician"><Technician /></ProtectedRoute>} />
<Route path="/dentist" element={<ProtectedRoute role="Dentist"><Dentist /></ProtectedRoute>} />
</Routes>
</div>
</>
);
}