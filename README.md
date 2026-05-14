# Retail Sales Forecasting & Inventory Optimization System

An industry-grade end-to-end analytical project designed to optimize retail supply chains through demand forecasting and scientific inventory replenishment strategies.

## 🚀 Overview
Retailers lose billions annually due to two primary issues:
1. **Stockouts**: Missing out on sales because items are not in stock.
2. **Overstock**: Tying up capital in slow-moving inventory that might expire or depreciate.

This project implements a data-driven system to solve these problems using **Time-Series Forecasting** and **Operations Research** (Inventory Optimization).

## 🛠️ Tech Stack
- **Dashboard**: React 18+, Vite, Tailwind CSS, shadcn/ui.
- **Analytics Engine**: TypeScript, Simple-Statistics, Danfo.js.
- **Visualization**: Recharts.
- **AI Integration**: Google Gemini API (for advanced demand pattern recognition).
- **Python Portfolio**: Full Python source code included in `/python_export` for GitHub proof-of-work.

## 📊 Core Features
- **Demand Forecasting**: Predicts next 7-30 days of sales based on historical trends and seasonality.
- **Inventory Optimization**:
    - **Safety Stock (SS)**: Buffer stock to handle demand variability.
    - **Reorder Point (ROP)**: The exact stock level that triggers a new order.
    - **Economic Order Quantity (EOQ)**: Calculates the ideal order size to minimize total costs.
- **Business Insights**: Real-time alerts for "At Risk" products and "Stockout" threats.

## 📁 Project Structure
```text
Retail-Sales-Forecasting-Inventory-Optimization/
├── data/               # Synthetic dataset generation logic
├── src/
│   ├── components/     # UI Components (Dashboard, Charts, Metrics)
│   ├── lib/            # Analytics Engine (Forecasting & Inventory logic)
│   └── python_export/  # Python source code for GitHub Portfolio
├── docs/               # Documentation and Case Studies
└── README.md           # Professional project documentation
```

## ⚙️ Installation & Usage
1. Clone the repository.
2. Run `npm install`.
3. Start the dev server with `npm run dev`.
4. Open the dashboard to explore live predictions.

## 📈 Learning Outcomes
- Time-series data engineering (Lags, Rolling averages).
- Implementing Inventory Policies (Fixed-period vs Fixed-quantity).
- Translating data predictions into operational business decisions.
- Building production-ready analytical dashboards.
