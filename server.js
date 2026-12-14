const http = require('node:http');
const { MongoClient } = require('mongodb');

const client = new MongoClient(process.env.MONGO_URL || 'mongodb://127.0.0.1:27017');
const title = 'Visit Counter Node App | MongoDB Visits';
const counters = client.db('demo').collection('counters');

http.createServer(async (request, response) => {
  if (request.url !== '/') {
    response.writeHead(404).end();
    return;
  }

  try {
    const counter = await counters.findOneAndUpdate(
      { _id: 'visits' },
      { $inc: { value: 1 } },
      { upsert: true, returnDocument: 'after' }
    );
    response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    response.end(`<!doctype html><html lang="en"><title>${title}</title>
      <h1>${title}</h1><p>Visits stored in MongoDB: ${counter.value}</p></html>`);
  } catch (error) {
    console.error(error.message);
    response.writeHead(503).end('Database unavailable');
  }
}).listen(3000, '0.0.0.0');

