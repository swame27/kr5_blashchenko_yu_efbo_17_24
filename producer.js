// practice-27/producer.js
// Запуск: node producer.js
import amqplib from 'amqplib';

const QUEUE = 'tasks_queue';
const DLQ   = 'dead_letter_queue';
const DLX   = 'dlx_exchange';

async function setupQueues(channel) {
  // Dead Letter Exchange и Queue
  await channel.assertExchange(DLX, 'direct', { durable: true });
  await channel.assertQueue(DLQ, { durable: true });
  await channel.bindQueue(DLQ, DLX, 'dead');

  // Основная очередь с DLX
  await channel.assertQueue(QUEUE, {
    durable: true,
    arguments: {
      'x-dead-letter-exchange':    DLX,
      'x-dead-letter-routing-key': 'dead',
    },
  });

  console.log('Очереди настроены: tasks_queue → [DLX] → dead_letter_queue');
}

async function sendTask(task) {
  const connection = await amqplib.connect('amqp://localhost');
  const channel    = await connection.createChannel();

  await setupQueues(channel);

  const message = JSON.stringify(task);
  channel.sendToQueue(QUEUE, Buffer.from(message), { persistent: true });
  console.log('[Producer] Отправлено:', task);

  setTimeout(() => connection.close(), 500);
}

// Отправляем тестовые задачи
const tasks = [
  { id: 1, type: 'email',  payload: { to: 'user1@example.com', subject: 'Задача выполнена' } },
  { id: 2, type: 'notify', payload: { userId: 42, message: 'Новая задача назначена' } },
  { id: 3, type: 'report', payload: { reportId: 'rpt-001', format: 'pdf' } },
];

for (const task of tasks) {
  await sendTask(task);
  await new Promise(r => setTimeout(r, 200));
}
