import pandas as pd
import numpy as np
from scipy.stats import norm

class InventoryOptimizer:
    def __init__(self, lead_time=5, service_level=0.95):
        self.lead_time = lead_time
        self.service_level = service_level
        self.z_score = norm.ppf(service_level)

    def calculate_metrics(self, history_df):
        """
        Calculates SS, ROP, and EOQ based on history.
        """
        avg_demand = history_df['qty_sold'].mean()
        std_demand = history_df['qty_sold'].std()
        
        # Safety Stock = Z * std_dev * sqrt(LeadTime)
        safety_stock = self.z_score * std_demand * np.sqrt(self.lead_time)
        
        # Reorder Point = (Avg Demand * Lead Time) + SS
        reorder_point = (avg_demand * self.lead_time) + safety_stock
        
        # EOQ (Economic Order Quantity)
        # Assuming fixed costs for simplicity
        ordering_cost = 100
        holding_cost = 2.0
        annual_demand = avg_demand * 365
        eoq = np.sqrt((2 * annual_demand * ordering_cost) / holding_cost)
        
        return {
            'safety_stock': int(safety_stock),
            'reorder_point': int(reorder_point),
            'eoq': int(eoq)
        }

def croston_forecast(ts, h=7, alpha=0.2):
    """
    Croston's method for intermittent demand.
    """
    d = np.array(ts) # demand
    cols = len(d)
    a = np.zeros(cols) # demand level
    p = np.zeros(cols) # period level
    f = np.zeros(cols) # forecast
    
    q = 1
    a[0] = d[0]
    p[0] = 1
    
    for i in range(1, cols):
        if d[i] > 0:
            a[i] = alpha * d[i] + (1 - alpha) * a[i-1]
            p[i] = alpha * q + (1 - alpha) * p[i-1]
            q = 1
        else:
            a[i] = a[i-1]
            p[i] = p[i-1]
            q += 1
        f[i] = a[i] / p[i]
        
    return np.array([f[-1]] * h)
