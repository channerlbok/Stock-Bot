import {
  getCustomPortfolioChartData,
  removeCustomPortfolioStock,
  addCustomPortfolioStock,
} from './stock_api';
import { describe, expect, it } from '@jest/globals';

describe('getCustomPortfolioChartdata', () => {
  it('returns portofolio chart data', async () => {
    const expected = { symbols: ['AAPL'], data: [] };

    globalThis.fetch = async () =>
      ({
        ok: true,
        json: async () => expected,
      }) as Response;
    const result = await getCustomPortfolioChartData();

    expect(result).toEqual(expected);
  });
});

describe('removeCustomPortfolioStock', () => {
  it('removes a stock from MyPortfolio', async () => {
    globalThis.fetch = async () =>
      ({
        ok: true,
        status: 204,
      }) as Response;

    const result = await removeCustomPortfolioStock('AAPL');

    expect(result).toBeUndefined();
  });
});

describe('addCustomPortfolioStock', () => {
  it('adds a stock to MyPortfolio', async () => {
    const expected = { symbols: ['AAPL'] };

    globalThis.fetch = async () =>
      ({
        ok: true,
        json: async () => expected,
      }) as Response;
    const result = await addCustomPortfolioStock('AAPL');

    expect(result).toEqual(expected);
  });
});
