## November 14 and 15

Reviewed existing code and made a plan to implement the Alpha Vantage calls

## November 16

• Added GET /api/stocks/:symbol/prices to return stock prices for a given symbol.
• Created a stock_prices table in the SQLite database with symbol as a foreign key that references stocks. This will ensure that both tables are consistent.
• Created alphavantage.ts that fetches monthly stock price data from ALPHA Vantage. The price data includes the date, open, high, low, close, and volume.
• Added functionality in server.ts to manage the above changes. The new functionality checks stocks to see if a symbol exists. If it does then it returns the price data in stock_prices. If the symbol does not exist in stocks then it fetches the data from AV, inserts the new symbol in stocks and then updates the stock_prices table.
• I loaded 25 stocks and their price data.
• Updated README.md

## November 22

Reviewed existing code and made a plan to create a basic chart

## November 23

• Added a POST /api/custom-portfolio endpoint for adding stocks to a user’s custom portfolio.
• Added the custom_portfolio table and database operations for storing portfolio stock symbols.
• Added logic to reuse existing stock prices or fetch and store missing price data from Alpha Vantage.
• Added the initial stock data chart experience in the frontend.
• Added frontend stock API support for requesting price data and updated the Stocks page to display prices in a chart.
• Added the chart dependencies to the frontend project.

## November 24

• Updated frontend dependencies
• Added a backend route (/api/custom-portfolio/chart) the joins custom_portfolio with stock_prices. Returns chart ready dates and prices for each stock symbol in the custom portfolio.
• Added a front end API helper in stock_api.ts for the eventual MyPortfolio page.

## November 28

• Reviewed PR 7
• Added the MyPortfolio page

## November 29

• Added chart to the Portfolio page
• Added functionality to add stocks to MyPortfolio
• Added functionality to delete stocks to MyPortfolio

## December 1

• Researched analytics.ts and planned how to implement in Stocks

## December 3

• Fixed some merge conflicts
• Added key stats to Stocks. I wanted to add an option to display the moving averages but it's too much work.

## December 4

• Added tests

## Current project structure and data flow

The current codebase uses a React frontend with React Router and Recharts, and a TypeScript backend using Express. The frontend calls the backend through `/api` endpoints. In local development, the frontend package is configured to proxy those requests to the backend at `http://localhost:3001`.

The backend uses Node.js's built-in SQLite module to save stock symbols, monthly prices, and custom portfolio symbols. When a requested stock has no saved prices, the backend requests monthly time-series data from Alpha Vantage using an API key from the backend environment, then saves the results to SQLite. The backend calculates stock statistics from saved prices, and the frontend displays price history and portfolio charts with Recharts.

## Repository and deployment

- GitHub repository: https://github.com/channerlbok/Stock-Bot
- Deployed application:

## External sources used
