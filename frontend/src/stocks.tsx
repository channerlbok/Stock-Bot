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
      <h1>This page is for researching and adding stocks to MyPortfolio</h1>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={symbol}
          onChange={(e) => setSymbol(e.target.value)}
          placeholder="Enter stock symbol"
        />
        <button type="submit" disabled={loading}>
          {loading ? 'Loading...' : 'Get Stock Data'}
        </button>
      </form>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {prices.length > 0 && (
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={prices}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="trade_date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="close"
              name="Closing Price"
              stroke="#8884d8"
              activeDot={{ r: 8 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
      {statisticsError && <p role="alert">{statisticsError}</p>}

      {statistics && (
        <section aria-labelledby="key-stats-heading">
          <h2 id="key-stats-heading">Key stats</h2>
          <p>
            Monthly history: {statistics.from} to {statistics.to}
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '12px',
            }}
          >
            <article>
              <h3>Overall change</h3>
              <p>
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
            {portfolioLoading ? 'Adding...' : 'ADD To MyPortfolio'}
          </button>

          {portfolioError && <p role="alert">{portfolioError}</p>}
          {portfolioMessage && <p role="status">{portfolioMessage}</p>}
        </>
      )}
    </>
  );
}
