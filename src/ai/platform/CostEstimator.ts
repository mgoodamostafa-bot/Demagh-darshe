import { ModelComplexity } from './ModelCapabilityResolver';

export interface CostEstimate {
  inputTokens: number;
  outputTokens: number;
  estimatedTimeMs: number;
  estimatedCostUsd: number;
  complexity: 'low' | 'medium' | 'high' | 'extreme';
  confidence: number; // percentage 0 - 100
}

export class CostEstimator {
  private static instance: CostEstimator;

  private constructor() {}

  public static getInstance(): CostEstimator {
    if (!CostEstimator.instance) {
      CostEstimator.instance = new CostEstimator();
    }
    return CostEstimator.instance;
  }

  /**
   * Estimates model resource demands before calling APIs
   */
  public estimate(
    prompt: string,
    complexityTier: ModelComplexity,
    systemInstructionLength: number = 0
  ): CostEstimate {
    // Estimator pricing structure per 1M tokens
    const priceMatrix: Record<ModelComplexity, { input: number; output: number; timeCoeff: number }> = {
      fast: { input: 0.075, output: 0.3, timeCoeff: 800 },
      balanced: { input: 0.15, output: 0.6, timeCoeff: 1200 },
      pro: { input: 1.25, output: 5.00, timeCoeff: 2200 },
      reasoning: { input: 2.50, output: 10.00, timeCoeff: 3500 },
      local: { input: 0, output: 0, timeCoeff: 1500 },
    };

    // Standard word token ratio: 1 word ~ 1.3 tokens
    const promptWords = prompt.split(/\s+/).length;
    const sysWords = systemInstructionLength > 0 ? 100 : 0; // typical system instruction overhead

    const estimatedInputTokens = Math.max(20, Math.ceil((promptWords + sysWords) * 1.4));
    
    // Estimate output based on requested prompt size or intent
    let estimatedOutputTokens = 150; // standard default
    const lowercasePrompt = prompt.toLowerCase();
    
    if (lowercasePrompt.includes('explain') || lowercasePrompt.includes('lخص') || lowercasePrompt.includes('write')) {
      estimatedOutputTokens = 450;
    } else if (lowercasePrompt.includes('code') || lowercasePrompt.includes('برمج')) {
      estimatedOutputTokens = 600;
    } else if (lowercasePrompt.includes('plan') || lowercasePrompt.includes('خطة')) {
      estimatedOutputTokens = 800;
    }

    const rates = priceMatrix[complexityTier] || priceMatrix.fast;

    // Calculate Costs (USD = (tokens / 1,000,000) * rate)
    const inputCost = (estimatedInputTokens / 1_000_000) * rates.input;
    const outputCost = (estimatedOutputTokens / 1_000_000) * rates.output;
    const estimatedCostUsd = inputCost + outputCost;

    // Estimate execution duration
    const baseDuration = rates.timeCoeff;
    const tokenDuration = (estimatedInputTokens * 0.5) + (estimatedOutputTokens * 8);
    const estimatedTimeMs = Math.ceil(baseDuration + tokenDuration);

    // Qualitative categorization
    let complexityRating: CostEstimate['complexity'] = 'low';
    const totalTokens = estimatedInputTokens + estimatedOutputTokens;
    if (totalTokens > 1000) complexityRating = 'extreme';
    else if (totalTokens > 500 || complexityTier === 'reasoning') complexityRating = 'high';
    else if (totalTokens > 200 || complexityTier === 'pro') complexityRating = 'medium';

    // Confidence rating based on prompt length and specificity
    let confidence = 75;
    if (prompt.length > 100) confidence += 15;
    if (prompt.length < 15) confidence -= 20;

    return {
      inputTokens: estimatedInputTokens,
      outputTokens: estimatedOutputTokens,
      estimatedTimeMs,
      estimatedCostUsd,
      complexity: complexityRating,
      confidence: Math.min(99, Math.max(30, confidence)),
    };
  }
}

export const costEstimator = CostEstimator.getInstance();
