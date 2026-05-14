export type AppView = 'Dashboard' | 'Forecasting' | 'Inventory' | 'Orders' | 'SourceData' | 'Reports' | 'Configuration';

export interface RetailDataPoint {
  date: string;
  qty_sold: number;
  on_promo: boolean;
  price: number;
  stock_on_hand: number;
  stockout_flag: number;
}

export interface ProductMetadata {
  id: string;
  name: string;
  category: string;
  unit_cost: number;
  holding_cost_rate: number;
  ordering_cost: number;
  lead_time: number;
  service_level: number;
}

export interface ForecastResult {
  date: string;
  predicted_qty: number;
  method: 'SMA' | 'Croston';
}

export interface InventoryMetrics {
  safetyStock: number;
  reorderPoint: number;
  eoq: number;
  avgDailyDemand: number;
  demandVolatility: number;
  currentStock: number;
  status: 'Healthy' | 'Low' | 'Critical' | 'Stockout';
  turnoverRate: number;
}

export interface SimulatedOrder {
  id: string;
  sku: string;
  qty: number;
  date: string;
  status: 'Pending' | 'Shipped' | 'Delivered';
  expectedArrival: string;
}
