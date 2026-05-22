import React from 'react';
import { Link } from 'react-router-dom';

export default function AboutPage() {
  return (
    <div style={{ maxWidth:'600px', margin:'4rem auto', padding:'2rem', background:'white', borderRadius:'12px', boxShadow:'0 1px 3px rgba(0,0,0,0.1)' }}>
      <h1 style={{ fontSize:'1.5rem', fontWeight:700, marginBottom:'1rem' }}>О проекте</h1>
      <p style={{ color:'#6b7280', lineHeight:1.6, marginBottom:'1rem' }}>
        Менеджер задач — итоговый проект КР5 по дисциплине "Фронтенд и бэкенд разработка".
      </p>
      <h2 style={{ fontSize:'1rem', fontWeight:600, marginBottom:'0.5rem' }}>Стек технологий:</h2>
      <ul style={{ color:'#6b7280', lineHeight:2, paddingLeft:'1.5rem' }}>
        <li>Frontend: React + Vite (практика 25)</li>
        <li>API: GraphQL + Apollo Server (практика 26)</li>
        <li>Очереди: RabbitMQ (практика 27)</li>
        <li>Backend: Node.js + Express + JWT</li>
        <li>База данных: SQLite (через Sequelize)</li>
        <li>Контейнеризация: Docker + Docker Compose</li>
      </ul>
      <Link to="/" style={{ display:'inline-block', marginTop:'1.5rem', color:'#6366f1', textDecoration:'none' }}>
        ← На доску
      </Link>
    </div>
  );
}
