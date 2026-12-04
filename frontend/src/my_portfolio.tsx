import { useEffect, useState } from 'react';
import {
  getCustomPortfolioChartData,
  removeCustomPortfolioStock,
} from './api/stock_api';
import type { CustomPortfolioChart } from './api/stock_api';
import {
  CartesianGrid,
  LineChart,
  Line,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts';

export default function MyPortfolio() {
  const [portfolio, setPortfolio] = useState<CustomPortfolioChart | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [removeSymbol, setRemoveSymbol] = useState<string | null>(null);
  const [removeError, setRemoveError] = useState('');

  useEffect(() => {
    async function loadPortfolio() {
      try {
        const result = await getCustomPortfolioChartData();
        setPortfolio(result);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Could not load the portfolio.',
        );
      } finally {
        setLoading(false);
      }
    }

    void loadPortfolio();
  }, []);

  async function handleRemove(symbol: string) {
    setRemoveSymbol(symbol);
    setRemoveError('');

    try {
      await removeCustomPortfolioStock(symbol);

      const updatedPortfolio = await getCustomPortfolioChartData();
      setPortfolio(updatedPortfolio);
    } catch (err) {
      setRemoveError(
        err instanceof Error
          ? err.message
          : `Failed to remove ${symbol} from MyPortfolio.`,
      );
    } finally {
      setRemoveSymbol(null);
    }
  }

  if (loading) return <p>Loading portfolio…</p>;
  if (error) return <p role="alert">{error}</p>;

  if (!portfolio || portfolio.symbols.length === 0) {
    return (
      <main>
        <h1>MyPortfolio</h1>
        <p>Your portfolio is empty. Add a stock from the Stocks page.</p>
      </main>
    );
  }
  const lineColors = [
    '#8884d8',
    '#82ca9d',
    '#ff7300',
    '#0088fe',
    '#ff4d4f',
    '#00c49f',
    '#ffbb28',
    '#a28fd0',
    '#ff6699',
    '#33cc33',
    '#9933ff',
    '#00b8d9',
    '#ff8c42',
    '#6c757d',
    '#17a2b8',
    '#dc3545',
  ];
  return (
    <main>
      <h1>MyPortfolio</h1>
      <ResponsiveContainer width="100%" height={400}>
        <LineChart data={portfolio.data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="trade_date" />
          <YAxis />
          <Tooltip />
          <Legend />

          {portfolio.symbols.map((symbol, index) => (
            <Line
              key={symbol}
              type="monotone"
              dataKey={symbol}
              name={symbol}
              stroke={lineColors[index % lineColors.length]}
              dot={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
      {removeError && <p role="alert">{removeError}</p>}

      <ul>
        {portfolio.symbols.map((symbol) => (
          <li key={symbol}>
            {symbol}{' '}
            <button
              type="button"
              onClick={() => handleRemove(symbol)}
              disabled={removeSymbol !== null}
            >
              {removeSymbol === symbol ? 'Removing...' : 'Remove'}
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
