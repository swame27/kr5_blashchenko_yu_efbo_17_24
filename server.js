import express from 'express';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { Sequelize, DataTypes } from 'sequelize';

const app  = express();
const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'secret_key_kr5';

app.use(express.json());

// ── База данных ───────────────────────────────────────────────────────────────

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './data/tasks.db',
  logging: false,
});

const User = sequelize.define('User', {
  id:           { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  username:     { type: DataTypes.STRING, unique: true, allowNull: false },
  passwordHash: { type: DataTypes.STRING, allowNull: false },
  role:         { type: DataTypes.STRING, defaultValue: 'user' },
}, { timestamps: false });

const Task = sequelize.define('Task', {
  id:     { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  title:  { type: DataTypes.STRING, allowNull: false },
  status: { type: DataTypes.STRING, defaultValue: 'Новые' },
  userId: { type: DataTypes.INTEGER },
}, { timestamps: true });

// ── Auth middleware ───────────────────────────────────────────────────────────

function authMiddleware(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Нет токена' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Недействительный токен' });
  }
}

// ── REST API ──────────────────────────────────────────────────────────────────

app.post('/api/auth/register', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ error: 'username и password обязательны' });
  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ username, passwordHash });
    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, username: user.username });
  } catch {
    res.status(409).json({ error: 'Пользователь уже существует' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ where: { username } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash)))
    return res.status(401).json({ error: 'Неверные данные' });
  const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, username: user.username });
});

app.get('/api/tasks', authMiddleware, async (req, res) => {
  const tasks = await Task.findAll({ where: { userId: req.user.id } });
  res.json(tasks);
});

app.post('/api/tasks', authMiddleware, async (req, res) => {
  const { title } = req.body;
  if (!title) return res.status(400).json({ error: 'title обязателен' });
  const task = await Task.create({ title, userId: req.user.id });
  res.status(201).json(task);
});

app.patch('/api/tasks/:id', authMiddleware, async (req, res) => {
  const task = await Task.findOne({ where: { id: req.params.id, userId: req.user.id } });
  if (!task) return res.status(404).json({ error: 'Задача не найдена' });
  await task.update(req.body);
  res.json(task);
});

app.delete('/api/tasks/:id', authMiddleware, async (req, res) => {
  const task = await Task.findOne({ where: { id: req.params.id, userId: req.user.id } });
  if (!task) return res.status(404).json({ error: 'Задача не найдена' });
  await task.destroy();
  res.json({ message: 'Удалено' });
});

// ── GraphQL (практика 26) ─────────────────────────────────────────────────────

const typeDefs = `#graphql
  type Task {
    id: ID!
    title: String!
    status: String!
  }

  type User {
    id: ID!
    username: String!
    role: String!
  }

  type Query {
    tasks: [Task!]!
    task(id: ID!): Task
    me: User
  }

  type Mutation {
    createTask(title: String!): Task!
    updateTask(id: ID!, status: String!): Task!
    deleteTask(id: ID!): Boolean!
  }
`;

const resolvers = {
  Query: {
    tasks: async (_, __, { user }) => {
      if (!user) throw new Error('Не авторизован');
      return Task.findAll({ where: { userId: user.id } });
    },
    task: async (_, { id }, { user }) => {
      if (!user) throw new Error('Не авторизован');
      return Task.findOne({ where: { id, userId: user.id } });
    },
    me: (_, __, { user }) => {
      if (!user) throw new Error('Не авторизован');
      return User.findByPk(user.id);
    },
  },
  Mutation: {
    createTask: async (_, { title }, { user }) => {
      if (!user) throw new Error('Не авторизован');
      return Task.create({ title, userId: user.id });
    },
    updateTask: async (_, { id, status }, { user }) => {
      if (!user) throw new Error('Не авторизован');
      const task = await Task.findOne({ where: { id, userId: user.id } });
      if (!task) throw new Error('Задача не найдена');
      return task.update({ status });
    },
    deleteTask: async (_, { id }, { user }) => {
      if (!user) throw new Error('Не авторизован');
      const task = await Task.findOne({ where: { id, userId: user.id } });
      if (!task) return false;
      await task.destroy();
      return true;
    },
  },
};

const gqlServer = new ApolloServer({ typeDefs, resolvers });
await gqlServer.start();

app.use('/graphql', expressMiddleware(gqlServer, {
  context: async ({ req }) => {
    try {
      const token = (req.headers.authorization || '').replace('Bearer ', '');
      const user = jwt.verify(token, JWT_SECRET);
      return { user };
    } catch { return { user: null }; }
  },
}));

// ── Запуск ────────────────────────────────────────────────────────────────────

import { mkdir } from 'fs/promises';
await mkdir('./data', { recursive: true });
await sequelize.sync({ alter: true });

app.listen(PORT, () => {
  console.log(`Сервер запущен на http://localhost:${PORT}`);
  console.log(`GraphQL:  http://localhost:${PORT}/graphql`);
  console.log(`REST API: http://localhost:${PORT}/api`);
});
