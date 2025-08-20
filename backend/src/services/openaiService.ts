import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'sk-fake-key-for-development',
});

export interface ContentSuggestion {
  type: 'title' | 'meta_description' | 'content' | 'heading';
  original: string;
  suggested: string;
  reason: string;
}

export interface SEOAnalysis {
  score: number;
  issues: string[];
  recommendations: string[];
  content_suggestions: ContentSuggestion[];
}

export class OpenAIService {
  async analyzeSEOContent(content: string, keyword: string): Promise<SEOAnalysis> {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OpenAI API key not configured');
    }

    try {
      const prompt = `
        Analyze the following content for SEO optimization targeting the keyword "${keyword}":
        
        Content: ${content}
        
        Please provide:
        1. An SEO score out of 100
        2. List of specific SEO issues found
        3. Actionable recommendations
        4. Content improvement suggestions
        
        Format the response as JSON with the following structure:
        {
          "score": number,
          "issues": ["issue1", "issue2"],
          "recommendations": ["rec1", "rec2"],
          "content_suggestions": [
            {
              "type": "title|meta_description|content|heading",
              "original": "original text",
              "suggested": "improved text",
              "reason": "explanation"
            }
          ]
        }
      `;

      const response = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are an expert SEO analyst. Analyze content and provide specific, actionable SEO recommendations.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        max_tokens: 1500,
        temperature: 0.3,
      });

      const result = response.choices[0]?.message?.content;
      if (!result) {
        throw new Error('No response from OpenAI');
      }

      return JSON.parse(result);
    } catch (error) {
      console.error('OpenAI API Error:', error);
      throw new Error('Failed to analyze content with AI');
    }
  }

  async generateKeywordSuggestions(topic: string, count: number = 10): Promise<string[]> {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OpenAI API key not configured');
    }

    try {
      const prompt = `
        Generate ${count} relevant SEO keywords for the topic: "${topic}"
        
        Return only a JSON array of keywords, like: ["keyword1", "keyword2", ...]
        Focus on:
        - Commercial intent keywords
        - Long-tail keywords
        - Informational keywords
        - Local keywords if applicable
      `;

      const response = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are an expert keyword researcher. Generate relevant, SEO-focused keywords.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        max_tokens: 500,
        temperature: 0.5,
      });

      const result = response.choices[0]?.message?.content;
      if (!result) {
        throw new Error('No response from OpenAI');
      }

      return JSON.parse(result);
    } catch (error) {
      console.error('OpenAI API Error:', error);
      throw new Error('Failed to generate keywords with AI');
    }
  }

  async optimizeMetaDescription(content: string, keyword: string): Promise<string> {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OpenAI API key not configured');
    }

    try {
      const prompt = `
        Create an optimized meta description for the following content, targeting the keyword "${keyword}":
        
        Content: ${content}
        
        Requirements:
        - 150-160 characters maximum
        - Include the target keyword naturally
        - Be compelling and click-worthy
        - Accurately describe the content
        
        Return only the meta description text.
      `;

      const response = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are an expert copywriter specializing in SEO meta descriptions.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        max_tokens: 100,
        temperature: 0.3,
      });

      return response.choices[0]?.message?.content?.trim() || '';
    } catch (error) {
      console.error('OpenAI API Error:', error);
      throw new Error('Failed to optimize meta description with AI');
    }
  }
}