import { dataUrl, getJson } from './data';

export const getHeartRate = async (signal?: AbortSignal) =>
  (await getJson<{ heartRate: number }>(dataUrl(4), signal)).heartRate;

/** How many readings an average can cover. There is one reading a second. */
export const periods = [10, 30, 60] as const;

/** The most readings worth keeping. */
export const historyLength = 60;

export const average = (readings: readonly number[], period: number) => {
  const recent = readings.slice(-period);
  return recent.length
    ? Math.round(recent.reduce((sum, rate) => sum + rate, 0) / recent.length)
    : 0;
};

export const chart = { width: 300, height: 100, min: 40, max: 140 };

/** The `points` of an SVG polyline: the newest reading is at the right edge. */
export const chartPoints = (readings: readonly number[]) =>
  readings
    .map((rate, index) => {
      const x = chart.width - (readings.length - 1 - index) * (chart.width / (historyLength - 1));
      const share =
        (Math.min(Math.max(rate, chart.min), chart.max) - chart.min) / (chart.max - chart.min);
      return `${x.toFixed(1)},${(chart.height * (1 - share)).toFixed(1)}`;
    })
    .join(' ');
