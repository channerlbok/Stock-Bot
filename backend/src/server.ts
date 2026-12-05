import express from 'express';
import path from 'node:path';
import type { ErrorRequestHandler } from 'express';
import { fetchStockData } from './alphavantage';
import { calculateStatistics } from './analytics';
import { isValidDate } from './dateValidation';
import {
  getStockAnalyticsPrices,
  getStockPrices,
  insertCustomPortfolio,
  insertStock,
  insertStockPrice,
  listStocks,
  listCustomPortfolio,
  deleteCustomPortfolio,
  getCustomPortfolioPrices,
} from './db';
import {
  getUser,
  createUser,
  deleteUser,
} from './userdb';
const emptyUserImage = '../../frontend/public/no-profile-picture-15257_128.png';

const app = express();
const port = Number(process.env.PORT ?? 3001);

app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// user operations
app.post('/api/user', (req, res) => {
  const action = req.headers['action'];
  console.log("request action is ",action, " and its type is ",typeof action);
  if (action === 'get') {
    console.log("in get action code ",req.body);
    const username = req.body?.User;
    const password = req.body?.Pass;
    if (typeof username !== 'string' || !username.trim()) {
      res.status(400).json({ error: 'username must be a string' });
      return;
    }
    if (typeof password !== 'string' || !password.trim()) {
      res.status(400).json({ error: 'password must be a string' });
      return;
    }
    const user = getUser(username,password);
    console.log('user data retrieved is:',user);
    if (user === undefined) {
      res.status(401).json({ error: 'user/pass combination not found' });
    } else if (user.profile_pic === '') {
      user.profile_pic = emptyUserImage;
    }
    res.json(user);
  } else if (action === 'create') {
    console.log("in create action code ",req.body);
    const username = req.body?.User;
    const password = req.body?.Pass;
    const email = req.body?.Email;
    const profile_pic = req.body?.Profile_Pic;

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

    try {
      const result = createUser(username,password,email,profile_pic);

      if (result.changes === 0) {
        res.status(409).json({ error: 'This user already exists' });
        return;
      }
      res.status(201).json(result);
    } catch (error:unknown) {
      console.log("error content:",error)
      if (error instanceof Error) {
        console.error("SQL failed with error message:",error.message);
        res.status(409).json({ 'error': error.message});
      } else {
        res.status(500).json({ 'error': 'Non Error SQL operation'}); 
      }
    }
  } else if (action === 'delete') {
    console.log("in delete action code ",req.body);
    const username = req.body?.User;
    const password = req.body?.Pass;

    try {
      const result = deleteUser(username,password);

      if (result.changes === 0) {
        res.status(409).json({ error: 'This User/Pass combo did not exist' });
        return;
      }
      res.status(201).json(result);
    } catch (error:unknown) {
      console.log("error content:",error)
      if (error instanceof Error) {
        console.error("SQL failed with error message:",error.message);
        res.status(409).json({ 'error': error.message});
      } else {
        res.status(500).json({ 'error': 'Non Error SQL operation'}); 
      }
    }
  } else {
    res.status(400).json({ error: 'unrecognized action' });
  }
});

// custom portfolio operations

// Get all stocks in the custom portfolio
app.get('/api/custom-portfolio', (_req, res) => {
  const portfolio = listCustomPortfolio.all();
  res.json(portfolio);
});

// Add a stock to the custom portfolio
app.post('/api/custom-portfolio', async (req, res, next) => {
  const symbol = req.body?.symbol;
  // normalize the symbol to uppercase and trim whitespace
  if (typeof symbol !== 'string' || !symbol.trim()) {
    res.status(400).json({ error: 'A stock symbol is required.' });
    return;
  }

  const normalizedSymbol = symbol.trim().toUpperCase();
  // Check is the stock symbol is already in the stocks and stock_prices tables, if not fetch the data and insert it into the database before adding to the custom portfolio.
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
    // Now add the stock to the custom portfolio
    const result = insertCustomPortfolio.run(normalizedSymbol);
    // If the stock is already in the custom portfolio return a 409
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
// Remove a stock from the custom portfolio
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

// Get stock prices for all stocks in the custom portfolio
app.get('/api/custom-portfolio/chart', (_req, res) => {
  const symbols = listCustomPortfolio.all().map((row) => String(row.symbol));

  const rows = getCustomPortfolioPrices.all();
  const pricesByDate = new Map<
    string,
    { trade_date: string; [symbol: string]: string | number }
  >();
  for (const row of rows) {
    const date = String(row.trade_date);
    const symbol = String(row.symbol);
    const price = pricesByDate.get(date) ?? { trade_date: date };
    price[symbol] = Number(row.close);
    pricesByDate.set(date, price);
  }

  res.json({
    symbols,
    data: [...pricesByDate.values()],
  });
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

// Statistics from saved monthly prices.
app.get('/api/stocks/:symbol/statistics', (req, res) => {
  const symbol = req.params.symbol.trim().toUpperCase();
  const { from, to } = req.query;

  if (from !== undefined && !isValidDate(from)) {
    res.status(400).json({ error: 'The from date must be a valid date in YYYY-MM-DD format.' });
    return;
  }

  if (to !== undefined && !isValidDate(to)) {
    res.status(400).json({ error: 'The to date must be a valid date in YYYY-MM-DD format.' });
    return;
  }

  if (typeof from === 'string' && typeof to === 'string' && from > to) {
    res.status(400).json({ error: 'The from date must be on or before the to date.' });
    return;
  }

  const startDate = typeof from === 'string' ? from : null;
  const endDate = typeof to === 'string' ? to : null;
  const rows = getStockAnalyticsPrices.all(
    symbol,
    startDate,
    startDate,
    endDate,
    endDate,
  );

  if (rows.length === 0) {
    res.status(404).json({ error: 'No saved prices were found for this symbol and date range.' });
    return;
  }

  const prices = rows.map((row) => ({
    trade_date: String(row.trade_date),
    close: Number(row.close),
    high: Number(row.high),
    low: Number(row.low),
    volume: Number(row.volume),
  }));

  res.json({ symbol, interval: 'monthly', ...calculateStatistics(prices) });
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

if (process.env.NODE_ENV === 'production') {
  const frontendDirectory = path.resolve(__dirname, '../../frontend/build');
  app.use(express.static(frontendDirectory));
  app.get('/{*page}', (_req, res) => {
    res.sendFile(path.join(frontendDirectory, 'index.html'));
  });
}

app.use(jsonErrorHandler);

app.listen(port, '0.0.0.0', () => {
  console.log(`Backend running at http://localhost:${port}`);
});
