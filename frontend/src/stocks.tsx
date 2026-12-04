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

    try {
      const stockData = await getStock(symbol);
      setPrices(stockData);

      if (stockData.length > 0) {
        setResearchedSymbol(stockData[0].symbol);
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
