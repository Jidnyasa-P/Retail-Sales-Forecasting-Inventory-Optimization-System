# Python Supply Chain Analytics Module

This directory contains the Python implementation of the Retail Sales Forecasting and Inventory Optimization system. It is designed to be used as a CLI tool or integrated into a larger Python-based data science pipeline.

## 📁 Files
- `data_generation.py`: Script to generate synthetic retail sales data (`retail_sales_history.csv`).
- `analytics.py`: Core logic for Inventory Optimization (SS, ROP, EOQ) and Time-Series Forecasting (Croston's Method).
- `main.py`: The orchestrator that runs the full analysis pipeline for multiple SKUs.
- `requirements.txt`: Python dependencies needed to run the module.

## 🚀 How to Run Locally
1. Ensure you have Python 3.9+ installed.
2. Create a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # Mac/Linux
   venv\Scripts\activate     # Windows
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run the main analysis:
   ```bash
   python main.py
   ```

## 📊 Analytics Details
- **Croston's Method**: Specifically used for intermittent demand patterns common in retail.
- **Inventory Policy**: Implements the $(s, Q)$ policy where $s$ is the Reorder Point and $Q$ is the Order Quantity.
