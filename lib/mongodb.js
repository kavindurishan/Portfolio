import { MongoClient } from 'mongodb';

const DEFAULT_DB_NAME = process.env.MONGODB_DB || 'krm_portfolio';

let cachedClient = globalThis.__krmMongoClient || null;
let cachedPromise = globalThis.__krmMongoPromise || null;

export async function getMongoDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not set in environment variables.');
  }

  if (cachedClient) {
    return cachedClient.db(DEFAULT_DB_NAME);
  }

  if (!cachedPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 8000,
    });
    cachedPromise = client.connect().then((connected) => {
      cachedClient = connected;
      globalThis.__krmMongoClient = connected;
      return connected;
    }).catch((err) => {
      cachedPromise = null;
      globalThis.__krmMongoPromise = null;
      throw err;
    });
    globalThis.__krmMongoPromise = cachedPromise;
  }

  const client = await cachedPromise;
  return client.db(DEFAULT_DB_NAME);
}

export async function getPortfolioCollection() {
  const db = await getMongoDb();
  return db.collection('portfolio_state');
}

export async function getReviewsCollection() {
  const db = await getMongoDb();
  return db.collection('client_reviews');
}
