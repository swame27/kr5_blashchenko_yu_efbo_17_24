import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка');
      localStorage.setItem('token', data.token);
      localStorage.setItem('username', data.username);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div style={{ display:'flex', justifyContent:'center', alignItems:'center', minHeight:'100vh' }}>
      <div style={{ background:'white', padding:'2rem', borderRadius:'12px', width:'360px', boxShadow:'0 1px 3px rgba(0,0,0,0.1)' }}>
        <h1 style={{ fontSize:'1.5rem', fontWeight:700, marginBottom:'1.5rem', textAlign:'center' }}>
          📋 Менеджер задач
        </h1>
        <h2 style={{ fontSize:'1rem', marginBottom:'1rem', color:'#6b7280' }}>
          {isRegister ? 'Регистрация' : 'Вход'}
        </h2>
        {error && <p style={{ color:'#ef4444', marginBottom:'1rem', fontSize:'0.85rem' }}>{error}</p>}
        <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'12px' }}>
          <input
            placeholder="Имя пользователя"
            value={username}
            onChange={e => setUsername(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Пароль"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
          <button type="submit" className="btn-primary">{isRegister ? 'Зарегистрироваться' : 'Войти'}</button>
        </form>
        <p style={{ marginTop:'1rem', textAlign:'center', fontSize:'0.85rem', color:'#6b7280' }}>
          {isRegister ? 'Уже есть аккаунт?' : 'Нет аккаунта?'}{' '}
          <button className="btn-ghost" style={{ padding:'0', textDecoration:'underline' }}
            onClick={() => setIsRegister(!isRegister)}>
            {isRegister ? 'Войти' : 'Зарегистрироваться'}
          </button>
        </p>
      </div>
    </div>
  );
}
