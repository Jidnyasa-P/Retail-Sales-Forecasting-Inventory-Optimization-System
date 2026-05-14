import { RetailDataPoint, ProductMetadata, ForecastResult, InventoryMetrics } from './types';
import * as ss from 'simple-statistics';

export class AnalyticsEngine {
  /**
   * Simple Moving Average Forecast
   */
  static getSMAForecast(data: RetailDataPoint[], horizon: number = 7, windowSize: number = 7): ForecastResult[] {
    const lastN = data.slice(-windowSize);
    const avg = lastN.reduce((sum, d) => sum + d.qty_sold, 0) / windowSize;
    
    const forecasts: ForecastResult[] = [];
    const lastDate = new Date(data[data.length - 1].date);
    
    for (let i = 1; i <= horizon; i++) {
        const nextDate = new Date(lastDate);
        nextDate.setDate(lastDate.getDate() + i);
        forecasts.push({
            date: nextDate.toISOString().split('T')[0],
            predicted_qty: Math.round(avg),
            method: 'SMA'
        });
    }
    return forecasts;
  }

  /**
   * Croston's Method for Intermittent Demand
   */
  static getCrostonForecast(data: RetailDataPoint[], horizon: number = 7, alpha: number = 0.2): ForecastResult[] {
    const qtys = data.map(d => d.qty_sold);
    let a = qtys[0] || 0; // demand level
    let p = 1; // period level
    let q = 1;

    for (let i = 1; i < qtys.length; i++) {
      if (qtys[i] > 0) {
        a = alpha * qtys[i] + (1 - alpha) * a;
        p = alpha * q + (1 - alpha) * p;
        q = 1;
      } else {
        q++;
      }
    }

    const forecastVal = p !== 0 ? Math.round(a / p) : 0;
    const forecasts: ForecastResult[] = [];
    const lastDate = new Date(data[data.length - 1].date);

    for (let i = 1; i <= horizon; i++) {
      const nextDate = new Date(lastDate);
      nextDate.setDate(lastDate.getDate() + i);
      forecasts.push({
        date: nextDate.toISOString().split('T')[0],
        predicted_qty: forecastVal,
        method: 'Croston'
      });
    }
    return forecasts;
  }

  /**
   * Inventory Optimization Logic
   */
  static calculateInventoryMetrics(
    history: RetailDataPoint[], 
    meta: ProductMetadata
  ): InventoryMetrics {
    const qtys = history.map(d => d.qty_sold);
    const avgDailyDemand = ss.mean(qtys);
    const demandVolatility = ss.standardDeviation(qtys);
    
    // Z-score for requested service level
    const z = this.getZScore(meta.service_level);
    
    // SS = z * sigma * sqrt(LeadTime)
    const safetyStock = Math.round(z * demandVolatility * Math.sqrt(meta.lead_time));
    
    // ROP = (Avg Demand * Lead Time) + SS
    const reorderPoint = Math.round((avgDailyDemand * meta.lead_time) + safetyStock);
    
    // EOQ = sqrt((2 * AnnualDemand * OrderCost) / (UnitCost * HoldingRate))
    const annualDemand = avgDailyDemand * 365;
    const annualHoldingCost = meta.unit_cost * (meta.holding_cost_rate * 12);
    const eoq = Math.round(Math.sqrt((2 * annualDemand * meta.ordering_cost) / annualHoldingCost));
    
    const currentStock = history[history.length - 1].stock_on_hand;
    
    // Turnover Rate = Cost of Goods Sold / Average Inventory
    const cogs = history.reduce((sum, d) => sum + (d.qty_sold * meta.unit_cost), 0);
    const avgInvUnits = ss.mean(history.map(d => d.stock_on_hand));
    const turnoverRate = avgInvUnits > 0 ? (cogs / (avgInvUnits * meta.unit_cost)) : 0;

    let status: InventoryMetrics['status'] = 'Healthy';
    if (currentStock <= 0) status = 'Stockout';
    else if (currentStock < (reorderPoint / 2)) status = 'Critical';
    else if (currentStock < reorderPoint) status = 'Low';

    return {
      safetyStock,
      reorderPoint,
      eoq,
      avgDailyDemand,
      demandVolatility,
      currentStock,
      status,
      turnoverRate
    };
  }

  private static getZScore(serviceLevel: number): number {
    if (serviceLevel >= 0.99) return 2.33;
    if (serviceLevel >= 0.95) return 1.65;
    if (serviceLevel >= 0.9) return 1.28;
    return 1.0;
  }
}
