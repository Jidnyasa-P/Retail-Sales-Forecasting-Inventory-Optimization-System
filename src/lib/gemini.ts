import { RetailDataPoint, ProductMetadata } from './types';

export async function getAIAnalysis(data: RetailDataPoint[], metadata: ProductMetadata) {
  try {
    const response = await fetch('/api/ai-analysis', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ data, metadata }),
    });
    const result = await response.json();
    return result.analysis;
  } catch (error) {
    console.error('AI Analysis Error:', error);
    return 'Failed to load AI insights.';
  }
}
