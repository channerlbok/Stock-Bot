import styles from './main.module.css';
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

  if (loading) return <p role="status">Loading portfolio…</p>;
  if (error) return <p role="alert">{error}</p>;

  if (!portfolio || portfolio.symbols.length === 0) {
    return (
      <section>
        <header className={styles.pageHeading}>
          <span className={styles.eyebrow}>Your watchlist</span>
          <h1>My Portfolio</h1>
          <p>Compare monthly price history for the stocks you follow.</p>
        </header>
        <div className={styles.emptyState}>
          <h2>No stocks yet</h2>
          <p>Add a stock from the Stocks page to start comparing.</p>
        </div>
      </section>
    );
  }
  const lineColors = [
    '#5eead4',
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
    <section>
      <header className={styles.pageHeading}>
        <span className={styles.eyebrow}>Your watchlist</span>
        <h1>My Portfolio</h1>
        <p>Compare monthly price history for the stocks you follow.</p>
      </header>
      <div className={styles.chartCard}>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={portfolio.data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
            <XAxis dataKey="trade_date" stroke="#a6b4c8" tick={{ fontSize: 12 }} minTickGap={48} />
            <YAxis stroke="#a6b4c8" tick={{ fontSize: 12 }} width={65} />
            <Tooltip contentStyle={{ background: '#1e293b', borderColor: '#52617a', color: '#f1f5f9' }} />
            <Legend />

            {portfolio.symbols.map((symbol, index) => (
              <Line
                key={symbol}
                type="monotone"
                dataKey={symbol}
                name={symbol}
                stroke={lineColors[index % lineColors.length]}
                dot={false}
                strokeWidth={2}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      {removeError && <p role="alert">{removeError}</p>}

      <ul className={styles.portfolioList}>
        {portfolio.symbols.map((symbol) => (
          <li key={symbol}>
            {symbol}{' '}
            <button
              className={styles.removeButton}
              type="button"
              onClick={() => handleRemove(symbol)}
              disabled={removeSymbol !== null}
            >
              {removeSymbol === symbol ? 'Removing...' : 'Remove'}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
