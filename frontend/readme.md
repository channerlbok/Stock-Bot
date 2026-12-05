## FrontEnd project for StockPile app

### install

    you should already be in the ./frontend folder to read this.  If not, navigate there in your terminal right now
    run ```npm install``` to ensure that all modules are installed

### run

    you should already be in the ./frontend folder to read this.  If not, navigate there in your terminal right now
    run ```npm start```
    * there is a possibility that you might be asked to configure defaults when running the project for the first time.  Enter 'y' if asked.
    this should spin up the frontend server on http://localhost:3000/ and automatically open your default browser to that page

### Tests

From the frontend folderm run `npm test`. The tests use the Reach Scripts test runner and a mock `fetch`
so the backend does not need to be running. They test three custom-portfolio API functions. The functions
are retrieving the chart data, removing a stock, and adding a stock. These tests cover the API helper functions; they do not test the rendered MyPortfolio page or make requests to a real backend.
