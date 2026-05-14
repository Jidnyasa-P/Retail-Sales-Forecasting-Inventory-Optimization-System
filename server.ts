import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Gemini Setup
  const apiKey = process.env.GEMINI_API_KEY || '';
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  // API Route for AI Insights & Advanced Forecast
  app.post('/api/ai-analysis', async (req, res) => {
    try {
      const { data, metadata } = req.body;
      
      const prompt = `
        You are a Retail Supply Chain Expert.
        Analyze the following sales history data for a product:
        Product: ${metadata.name} (ID: ${metadata.id})
        Category: ${metadata.category}
        Lead Time: ${metadata.lead_time} days
        
        Recent Sales History (last 30 days):
        ${JSON.stringify(data.slice(-30))}

        Task:
        1. Identify any patterns (seasonality, promo impact).
        2. Provide a qualitative demand forecast for the next 7 days.
        3. Suggest replenishment strategy improvements.
        4. Detect potential stockout risks based on current trends.

        Return your response in structured Markdown. Be professional and concise.
      `;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      res.json({ analysis: response.text() });
    } catch (error) {
      console.error('Gemini API Error:', error);
      res.status(500).json({ error: 'Failed to generate AI analysis' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
