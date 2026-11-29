import { useEffect, useState } from 'react';
import { getCustomPortfolioChartData } from './api/stock_api';
import type { CustomPortfolioChart } from './api/stock_api';

export default function MyPortfolio() {
  const [portfolio, setPortfolio] = useState<CustomPortfolioChart | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  if (loading) return <p>Loading portfolio…</p>;
  if (error) return <p role="alert">{error}</p>;

  if (!portfolio || portfolio.symbols.length === 0) {
    return (
      <main>
        <h1>My Portfolio</h1>
        <p>Your portfolio is empty. Add a stock from the Stocks page.</p>
      </main>
    );
  }

  return (
    <main>
      <h1>My Portfolio</h1>
      <p>Stocks: {portfolio.symbols.join(', ')}</p>
    </main>
  );
}
