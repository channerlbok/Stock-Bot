import express from 'express';
import type { ErrorRequestHandler } from 'express';
import { fetchStockData } from './alphavantage';
import {
  getStockPrices,
  insertCustomPortfolio,
  insertStock,
  insertStockPrice,
  listStocks,
  listCustomPortfolio,
  deleteCustomPortfolio,
} from './db';
import {
  getUser,
  createUser,
} from './userdb';

const app = express();
const port = Number(process.env.PORT ?? 3001);

app.use(express.json());

// user operations
app.post('/api/user', (req, res) => {
  if (req.body.Action= 'get') {
    const username = req.body?.username;
    const password = req.body?.password;
    if (typeof username !== 'string' || !password.trim()) {
      res.status(400).json({ error: 'username must be a string' });
      return;
    }
    if (typeof password !== 'string' || !password.trim()) {
      res.status(400).json({ error: 'password must be a string' });
      return;
    }
    const user = getUser.run(username,password);
    res.json(user);
  } else if (req.body.Action= 'create') {
    const username = req.body?.username;
    const password = req.body?.password;
    const email = req.body?.email;
    const profile_pic = req.body?.profile_pic;

    if (typeof username !== 'string' || !username.trim()) {
      res.status(400).json({ error: 'username must be a string' });
      return;
    }
    if (typeof password !== 'string' || !password.trim()) {
      res.status(400).json({ error: 'password must be a string' });
      return;
    }
    if (typeof email !== 'string' || !email.trim()) {
      res.status(400).json({ error: 'email must be a string' });
      return;
    }

    const result = createUser.run(username,password,email,profile_pic);

    if (result.changes === 0) {
      res.status(409).json({ error: 'This user already exists' });
      return;
    }

    res.status(201).json(result);
  } else {
    res.status(400).json({ error: 'unrecognized action' });
  }
});

// custom portfolio operations
app.get('/api/custom-portfolio', (_req, res) => {
  const portfolio = listCustomPortfolio.all();
  res.json(portfolio);
});

app.post('/api/custom-portfolio', async (req, res, next) => {
  const symbol = req.body?.symbol;

  if (typeof symbol !== 'string' || !symbol.trim()) {
    res.status(400).json({ error: 'A stock symbol is required.' });
    return;
  }

  const normalizedSymbol = symbol.trim().toUpperCase();

  try {
    insertStock.run(normalizedSymbol);

    const existingPrices = getStockPrices.all(normalizedSymbol);

    if (existingPrices.length === 0) {
      const rows = await fetchStockData(normalizedSymbol);

      for (const row of rows) {
        insertStockPrice.run(
          row.symbol,
          row.trade_date,
          row.open,
          row.high,
          row.low,
          row.close,
          row.volume,
        );
      }
    }

    const result = insertCustomPortfolio.run(normalizedSymbol);

    if (result.changes === 0) {
      res.status(409).json({
        error: 'This stock is already in your portfolio.',
      });
      return;
    }

    res.status(201).json({ symbol: normalizedSymbol });
  } catch (error) {
    next(error);
  }
});

app.delete('/api/custom-portfolio/:symbol', (req, res) => {
  const symbol = req.params.symbol.trim().toUpperCase();
  const result = deleteCustomPortfolio.run(symbol);

  if (result.changes === 0) {
    res.status(404).json({
      error: 'This stock is not in your portfolio.',
    });
    return;
  }

  res.status(204).send();
});

// stock operations
app.get('/api/stocks', (_req, res) => {
  res.json(listStocks.all());
});

app.post('/api/stocks', (req, res) => {
  const symbol = req.body?.symbol;

  if (typeof symbol !== 'string' || !symbol.trim()) {
    res.status(400).json({ error: 'A stock symbol is required.' });
    return;
  }

  const normalizedSymbol = symbol.trim().toUpperCase();
  const result = insertStock.run(normalizedSymbol);

  if (result.changes === 0) {
    res.status(409).json({ error: 'This stock has already been added.' });
    return;
  }

  const stock = { symbol: normalizedSymbol };
  res.status(201).json(stock);
});

// stock_prices operations
app.get('/api/stocks/:symbol/prices', async (req, res, next) => {
  const symbol = req.params.symbol.trim().toUpperCase();
  // Check to see if symbol already exists with stock prices before fetching.
  try {
    const savedPrices = getStockPrices.all(symbol);

    if (savedPrices.length > 0) {
      console.log(`${symbol} is already in the database.`);
      res.json(savedPrices);
      return; // Data already exists in the database, so we return it without fetching from Alpha Vantage.
    }
    // db does have prices for the symbol so we fetch
    const rows = await fetchStockData(symbol);
    // Insert the symbol into stocks first because of foreign key.
    insertStock.run(symbol);
    // Insert stock prices
    for (const row of rows) {
      insertStockPrice.run(
        row.symbol,
        row.trade_date,
        row.open,
        row.high,
        row.low,
        row.close,
        row.volume,
      );
    }
    // Success
    console.log(`Successfully loaded ${rows.length} prices for ${symbol}.`);
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

const jsonErrorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error.name === 'TimeoutError') {
    res
      .status(504)
      .json({ error: 'The stock data service took too long to respond.' });
    return;
  }

  if (
    error instanceof Error &&
    'status' in error &&
    (error.status === 502 || error.status === 503)
  ) {
    console.error(error);
    res.status(error.status).json({ error: error.message });
    return;
  }

  if (error.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Invalid JSON request body.' });
    return;
  }

  if (error.type === 'entity.too.large') {
    res.status(413).json({ error: 'The request body is too large.' });
    return;
  }

  console.error(error);
  res.status(500).json({ error: 'Unable to process the request.' });
};

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

app.use(jsonErrorHandler);

app.listen(port, () => {
  console.log(`Backend running at http://localhost:${port}`);
});
