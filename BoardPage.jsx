import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const COLUMNS = ['Новые', 'В работе', 'Готово'];
const API = '/api';

function getToken() { return localStorage.getItem('token'); }
function headers() { return { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` }; }

export default function BoardPage() {
  const [tasks, setTasks]     = useState([]);
  const [newTitle, setNewTitle] = useState('');
  const [error, setError]     = useState('');
  const navigate = useNavigate();
  const username = localStorage.getItem('username');

  async function loadTasks() {
    try {
      const res = await fetch(`${API}/tasks`, { headers: headers() });
      if (res.status === 401) { logout(); return; }
      const data = await res.json();
      setTasks(data);
    } catch { setError('Ошибка загрузки задач'); }
  }

  useEffect(() => { loadTasks(); }, []);

  async function createTask(e) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    try {
      const res = await fetch(`${API}/tasks`, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({ title: newTitle }),
      });
      if (!res.ok) throw new Error();
      setNewTitle('');
      loadTasks();
    } catch { setError('Ошибка создания задачи'); }
  }

  async function moveTask(id, status) {
    await fetch(`${API}/tasks/${id}`, {
      method: 'PATCH',
      headers: headers(),
      body: JSON.stringify({ status }),
    });
    loadTasks();
  }

  async function deleteTask(id) {
    await fetch(`${API}/tasks/${id}`, { method: 'DELETE', headers: headers() });
    loadTasks();
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    navigate('/login');
  }

  const tasksByColumn = col => tasks.filter(t => t.status === col);

  return (
    <div style={{ minHeight:'100vh', background:'#f3f4f6' }}>
      {/* Шапка */}
      <header style={{ background:'white', borderBottom:'1px solid #e5e7eb', padding:'1rem 2rem', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'1rem' }}>
          <h1 style={{ fontSize:'1.25rem', fontWeight:700 }}>📋 Менеджер задач</h1>
          <Link to="/about" style={{ color:'#6b7280', fontSize:'0.85rem', textDecoration:'none' }}>О проекте</Link>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:'12px' }}>
          <span style={{ fontSize:'0.85rem', color:'#6b7280' }}>👤 {username}</span>
          <button className="btn-ghost" onClick={logout}>Выйти</button>
        </div>
      </header>

      {/* Форма добавления */}
      <div style={{ padding:'1.5rem 2rem' }}>
        {error && <p style={{ color:'#ef4444', marginBottom:'1rem' }}>{error}</p>}
        <form onSubmit={createTask} style={{ display:'flex', gap:'8px', maxWidth:'500px' }}>
          <input
            placeholder="Новая задача..."
            value={newTitle}
            onChange={e => setNewTitle(e.target.value)}
          />
          <button type="submit" className="btn-primary" style={{ whiteSpace:'nowrap' }}>+ Добавить</button>
        </form>
      </div>

      {/* Kanban-доска */}
      <div style={{ display:'flex', gap:'1rem', padding:'0 2rem 2rem', overflowX:'auto' }}>
        {COLUMNS.map(col => (
          <div key={col} style={{ flex:1, minWidth:'260px', background:'white', borderRadius:'10px', padding:'1rem', boxShadow:'0 1px 3px rgba(0,0,0,0.08)' }}>
            <h2 style={{ fontSize:'0.95rem', fontWeight:600, marginBottom:'1rem', color:'#374151' }}>
              {col} <span style={{ color:'#9ca3af', fontWeight:400 }}>({tasksByColumn(col).length})</span>
            </h2>
            <div style={{ display:'flex', flexDirection:'column', gap:'8px' }}>
              {tasksByColumn(col).map(task => (
                <div key={task.id} style={{ background:'#f9fafb', border:'1px solid #e5e7eb', borderRadius:'8px', padding:'10px 12px' }}>
                  <p style={{ fontSize:'0.9rem', marginBottom:'8px' }}>{task.title}</p>
                  <div style={{ display:'flex', gap:'4px', flexWrap:'wrap' }}>
                    {COLUMNS.filter(c => c !== col).map(c => (
                      <button key={c} onClick={() => moveTask(task.id, c)}
                        style={{ fontSize:'0.75rem', padding:'3px 8px', background:'#ede9fe', color:'#6366f1', borderRadius:'4px' }}>
                        → {c}
                      </button>
                    ))}
                    <button onClick={() => deleteTask(task.id)}
                      style={{ fontSize:'0.75rem', padding:'3px 8px', background:'#fee2e2', color:'#ef4444', borderRadius:'4px' }}>
                      Удалить
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
