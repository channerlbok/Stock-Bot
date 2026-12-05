import styles from './main.module.css';
import { FormEvent, useState, ReactElement } from 'react';
import { useOutletContext } from 'react-router-dom';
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
import {
  addCustomPortfolioStock,
  getStock,
  StockPrice,
  PortfolioStock,
  StockStatistics,
  getStockStatistics,
} from './api/stock_api';

// This component allows users to research stocks and add them to their custom portfolio.
export default function Stocks(): ReactElement {
  const { userData, setUserData } = useOutletContext();
  const updateUserData = (newUserName) => {
    setUserData({ userName: newUserName, userImage: userData.userImage });
  };
  // State for stock prices
  const [symbol, setSymbol] = useState('');
  const [prices, setPrices] = useState<StockPrice[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  // State for analytics and statistics
  const [statistics, setStatistics] = useState<StockStatistics | null>(null);
  const [statisticsError, setStatisticsError] = useState('');
  // State for custom portfolio
  const [portfolioSymbol, setPortfolioSymbol] = useState('');
  const [portfolio, setPortfolio] = useState<PortfolioStock[]>([]);
  const [portfolioLoading, setPortfolioLoading] = useState(false);
  const [portfolioError, setPortfolioError] = useState('');
  const [researchedSymbol, setResearchedSymbol] = useState('');
  const [portfolioMessage, setPortfolioMessage] = useState('');
  // Function to handle form submission for researching a stock
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError('');
    setResearchedSymbol('');
    setPortfolioMessage('');
    setPortfolioError('');
    setPrices([]);
    setStatistics(null);
    setStatisticsError('');

    try {
      const stockData = await getStock(symbol);
      setPrices(stockData);

      if (stockData.length > 0) {
        setResearchedSymbol(stockData[0].symbol);

        try {
          const result = await getStockStatistics(stockData[0].symbol);
          setStatistics(result);
        } catch (err) {
          setStatisticsError(
            err instanceof Error
              ? err.message
              : 'Failed to fetch stock statistics.',
          );
        }
      }
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to fetch stock data');
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleAddToPortfolio() {
    setPortfolioLoading(true);
    setPortfolioError('');
    setPortfolioMessage('');

    try {
      await addCustomPortfolioStock(researchedSymbol);
      setPortfolioMessage(`${researchedSymbol} added to MyPortfolio.`);
    } catch (err) {
      setPortfolioError(
        err instanceof Error
          ? err.message
          : 'Failed to add the stock to MyPortfolio.',
      );
    } finally {
      setPortfolioLoading(false);
    }
  }

  return (
    <>
      <header className={styles.pageHeading}>
        <span className={styles.eyebrow}>Stock research</span>
        <h1>Explore the numbers.</h1>
        <p>Look up a stock, review its monthly history, and add it to your portfolio.</p>
      </header>
      <form className={styles.searchForm} onSubmit={handleSubmit}>
        <div className={styles.searchField}>
          <label htmlFor="stock-symbol">Stock symbol</label>
          <input
            id="stock-symbol"
            type="text"
            value={symbol}
            onChange={(e) => setSymbol(e.target.value)}
            placeholder="e.g. AAPL"
          />
        </div>
        <button type="submit" disabled={loading}>
          {loading ? 'Loading...' : 'Get Stock Data'}
        </button>
      </form>
      {error && <p role="alert">{error}</p>}
      {!loading && !error && prices.length === 0 && (
        <section className={styles.emptyState}>
          <h2>Your research starts here</h2>
          <p>Enter a stock symbol above to view its chart and key statistics.</p>
        </section>
      )}
      {loading && <p role="status">Loading stock history and statistics...</p>}
      {prices.length > 0 && (
        <section className={styles.chartCard} aria-label="Stock price history">
          <h2>{researchedSymbol} closing prices</h2>
          <p>Monthly price history</p>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={prices}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
              <XAxis dataKey="trade_date" stroke="#a6b4c8" tick={{ fontSize: 12 }} minTickGap={48} />
              <YAxis stroke="#a6b4c8" tick={{ fontSize: 12 }} width={65} />
              <Tooltip contentStyle={{ background: '#1e293b', borderColor: '#52617a', color: '#f1f5f9' }} />
              <Legend />
              <Line
                type="monotone"
                dataKey="close"
                name="Closing Price"
                stroke="#5eead4"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 8 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </section>
      )}
      {statisticsError && <p role="alert">{statisticsError}</p>}

      {statistics && (
        <section className={styles.statsSection} aria-labelledby="key-stats-heading">
          <h2 id="key-stats-heading">Key stats</h2>
          <p>
            Monthly history: {statistics.from} to {statistics.to}
          </p>

          <div className={styles.statsGrid}>
            <article>
              <h3>Overall change</h3>
              <p className={statistics.priceChange >= 0 ? styles.positive : styles.negative}>
                {statistics.priceChange >= 0 ? '+' : '-'}$
                {Math.abs(statistics.priceChange).toFixed(2)}
                {' ('}
                {statistics.percentageChange === null
                  ? 'N/A'
                  : `${statistics.percentageChange.toFixed(2)}%`}
                {')'}
              </p>
            </article>

            <article>
              <h3>Highest price</h3>
              <p>${statistics.highestPrice.toFixed(2)}</p>
            </article>

            <article>
              <h3>Lowest price</h3>
              <p>${statistics.lowestPrice.toFixed(2)}</p>
            </article>

            <article>
              <h3>Average closing price</h3>
              <p>${statistics.averageClosingPrice.toFixed(2)}</p>
            </article>

            <article>
              <h3>Maximum drawdown</h3>
              <p>
                {statistics.maximumDrawdown.percentage === null
                  ? 'N/A'
                  : `${statistics.maximumDrawdown.percentage.toFixed(2)}%`}
              </p>
            </article>
          </div>
        </section>
      )}
      {researchedSymbol && (
        <>
          <button
            type="button"
            onClick={handleAddToPortfolio}
            disabled={portfolioLoading}
          >
            {portfolioLoading ? 'Adding...' : 'Add to My Portfolio'}
          </button>

          {portfolioError && <p role="alert">{portfolioError}</p>}
          {portfolioMessage && <p role="status">{portfolioMessage}</p>}
        </>
      )}
    </>
  );
}
