// Interfaces
export interface StockStatistics {
  symbol: string;
  interval: 'monthly';
  from: string;
  to: string;
  priceChange: number;
  percentageChange: number | null;
  averageClosingPrice: number;
  highestPrice: number;
  lowestPrice: number;
  maximumDrawdown: {
    percentage: number | null;
  };
}

export interface StockPrice {
  symbol: string;
  trade_date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}
export interface PortfolioStock {
  symbol: string;
}
export interface PortfolioChartPoint {
  trade_date: string;
  [symbol: string]: string | number;
}
export interface CustomPortfolioChart {
  symbols: string[];
  data: PortfolioChartPoint[];
}

// This function makes a GET request to the backend to fetch stock prices for a given ticker symbol.
export async function getStock(ticker: string): Promise<StockPrice[]> {
  const symbol = ticker.trim().toUpperCase();

  if (!symbol) {
    throw new Error('Please enter a valid stock symbol.');
  }

  const response = await fetch(
    `/api/stocks/${encodeURIComponent(symbol)}/prices`,
  );

  if (!response.ok) {
    const body = await response.json();
    throw new Error(body.error || 'Failed to fetch stock prices.');
  }

  return await response.json();
}

export async function getStockStatistics(
  ticker: string,
): Promise<StockStatistics> {
  const symbol = ticker.trim().toUpperCase();

  if (!symbol) {
    throw new Error('Please enter a valid stock symbol.');
  }

  const response = await fetch(
    `/api/stocks/${encodeURIComponent(symbol)}/statistics`,
  );

  if (!response.ok) {
    const body = await response.json();
    throw new Error(body.error || 'Failed to fetch stock statistics.');
  }
  return await response.json();
}

// This function makes a POST request to the backend to add a stock to the user's custom portfolio.
export async function addCustomPortfolioStock(
  symbol: string,
): Promise<PortfolioStock> {
  const normalizedSymbol = symbol.trim().toUpperCase();

  if (!normalizedSymbol) {
    throw new Error('Please enter a valid stock symbol.');
  }

  const response = await fetch('/api/custom-portfolio', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ symbol: normalizedSymbol }),
  });

  if (!response.ok) {
    const body = await response.json();
    throw new Error(
      body.error || 'Failed to add a stock to the custom portfolio.',
    );
  }
  return await response.json();
}

// This function make a GET request to the backend to fetch all stocks in the user's custom portfolio.
export async function getCustomPortfolioStocks(): Promise<PortfolioStock[]> {
  const response = await fetch('/api/custom-portfolio');

  if (!response.ok) {
    const body = await response.json();
    throw new Error(body.error || 'Failed to fetch custom portfolio stocks.');
  }

  return await response.json();
}

// This funtion makes a DELETE request to the backend to remove a stock from the user's custom portfolio.
export async function removeCustomPortfolioStock(
  symbol: string,
): Promise<void> {
  const response = await fetch(
    `/api/custom-portfolio/${encodeURIComponent(symbol)}`,
    { method: 'DELETE' },
  );

  if (!response.ok && response.status !== 204) {
    const body = await response.json();
    throw new Error(body.error || 'Failed to remove the stock.');
  }
}

export async function getCustomPortfolioChartData(): Promise<CustomPortfolioChart> {
  const response = await fetch('/api/custom-portfolio/chart');

  if (!response.ok) {
    const body = await response.json();
    throw new Error(body.error || 'Failed to fetch portfolio chart data.');
  }

  return await response.json();
}
