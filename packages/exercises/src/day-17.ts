export interface Purchase {
  id: number;
  name: string;
  cost: number;
}

/** In dollars, to the cent, so that adding floats does not show. */
export const totalCost = (purchases: readonly Purchase[]) =>
  Math.round(purchases.reduce((sum, { cost }) => sum + cost, 0) * 100) / 100;

const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export const formatMoney = (amount: number) => dollars.format(amount);
