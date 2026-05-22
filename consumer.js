// practice-27/consumer.js
// Запуск воркеров: WORKER_ID=1 node consumer.js
//                 WORKER_ID=2 node consumer.js
import amqplib from 'amqplib';

const QUEUE       = 'tasks_queue';
const DLQ         = 'dead_letter_queue';
const DLX         = 'dlx_exchange';
const MAX_RETRIES  = 3;
const WORKER_ID   = process.env.WORKER_ID || '1';

// ── Retry с экспоненциальной задержкой ───────────────────────────────────────

async function processWithRetry(data, processor) {
  const baseDelay  = 1000;
  const maxDelay   = 15000;
  let attempt = 0;

  while (attempt <= MAX_RETRIES) {
    try {
      await processor(data);
      console.log(`[Worker ${WORKER_ID}] ✅ Обработано за ${attempt + 1} попытку(и):`, data);
      return true;
    } catch (err) {
      attempt++;
      if (attempt > MAX_RETRIES) {
        console.error(`[Worker ${WORKER_ID}] ❌ Исчерпаны все попытки. → DLQ`);
        return false;
      }
      const delay = Math.min(baseDelay * 2 ** (attempt - 1), maxDelay) + Math.random() * 500;
      console.warn(`[Worker ${WORKER_ID}] ⚠️  Попытка ${attempt}/${MAX_RETRIES} провалилась: ${err.message}. Повтор через ${Math.round(delay)}ms`);
      await new Promise(r => setTimeout(r, delay));
    }
  }
}

// ── Обработчики задач ─────────────────────────────────────────────────────────

async function processTask(task) {
  // Имитация обработки (иногда падает)
  await new Promise(r => setTimeout(r, 500 + Math.random() * 500));

  if (Math.random() < 0.3) {
    throw new Error(`Временная ошибка при обработке задачи типа ${task.type}`);
  }

  switch (task.type) {
    case 'email':
      console.log(`[Worker ${WORKER_ID}] 📧 Email отправлен на ${task.payload.to}`);
      break;
    case 'notify':
      console.log(`[Worker ${WORKER_ID}] 🔔 Уведомление для user ${task.payload.userId}`);
      break;
    case 'report':
      console.log(`[Worker ${WORKER_ID}] 📄 Отчёт ${task.payload.reportId} сгенерирован`);
      break;
    default:
      console.log(`[Worker ${WORKER_ID}] ❓ Неизвестный тип задачи: ${task.type}`);
  }
}

// ── Consumer ──────────────────────────────────────────────────────────────────

async function startConsumer() {
  const connection = await amqplib.connect('amqp://localhost');
  const channel    = await connection.createChannel();

  // Настройка очередей
  await channel.assertExchange(DLX, 'direct', { durable: true });
  await channel.assertQueue(DLQ, { durable: true });
  await channel.bindQueue(DLQ, DLX, 'dead');
  await channel.assertQueue(QUEUE, {
    durable: true,
    arguments: {
      'x-dead-letter-exchange':    DLX,
      'x-dead-letter-routing-key': 'dead',
    },
  });

  // Один воркер обрабатывает одно сообщение за раз
  channel.prefetch(1);

  console.log(`[Worker ${WORKER_ID}] 🚀 Запущен, ожидание задач из "${QUEUE}"...`);

  channel.consume(QUEUE, async (msg) => {
    if (!msg) return;

    const data = JSON.parse(msg.content.toString());
    console.log(`[Worker ${WORKER_ID}] 📥 Получено:`, data);

    const success = await processWithRetry(data, processTask);

    if (success) {
      channel.ack(msg);
    } else {
      // Отправляем в DLQ (nack без requeue)
      channel.nack(msg, false, false);
    }
  });
}

await startConsumer();
