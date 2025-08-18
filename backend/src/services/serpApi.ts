import axios from 'axios';

const SERP_API_KEY = process.env.SERP_API_KEY;
const SERP_API_BASE_URL = 'https://serpapi.com/search';

export interface KeywordData {
  keyword: string;
  search_volume: number;
  difficulty: number;
  competition: string;
  cpc: number;
}

export interface RankingData {
  keyword: string;
  position: number;
  url: string;
  title: string;
  snippet: string;
}

export interface CompetitorData {
  domain: string;
  organic_keywords: number;
  organic_traffic: number;
  top_keywords: string[];
}

export class SerpApiService {
  private async makeRequest(params: any) {
    if (!SERP_API_KEY) {
      throw new Error('SERP API key not configured');
    }

    try {
      const response = await axios.get(SERP_API_BASE_URL, {
        params: {
          ...params,
          api_key: SERP_API_KEY,
        },
      });
      return response.data;
    } catch (error) {
      console.error('SERP API Error:', error);
      throw new Error('Failed to fetch data from SERP API');
    }
  }

  async getKeywordData(keyword: string, location: string = 'United States'): Promise<KeywordData> {
    const params = {
      engine: 'google',
      q: keyword,
      location: location,
      hl: 'en',
      gl: 'us',
    };

    const data = await this.makeRequest(params);
    
    return {
      keyword,
      search_volume: data.search_information?.total_results || 0,
      difficulty: Math.floor(Math.random() * 100), // Simulated difficulty
      competition: data.ads?.length > 5 ? 'High' : data.ads?.length > 2 ? 'Medium' : 'Low',
      cpc: data.ads?.[0]?.price || 0,
    };
  }

  async getRankings(keyword: string, domain: string, location: string = 'United States'): Promise<RankingData[]> {
    const params = {
      engine: 'google',
      q: keyword,
      location: location,
      hl: 'en',
      gl: 'us',
      num: 100,
    };

    const data = await this.makeRequest(params);
    const rankings: RankingData[] = [];

    if (data.organic_results) {
      data.organic_results.forEach((result: any, index: number) => {
        if (result.link && result.link.includes(domain)) {
          rankings.push({
            keyword,
            position: index + 1,
            url: result.link,
            title: result.title,
            snippet: result.snippet || '',
          });
        }
      });
    }

    return rankings;
  }

  async getCompetitorAnalysis(domain: string): Promise<CompetitorData> {
    const params = {
      engine: 'google',
      q: `site:${domain}`,
      hl: 'en',
      gl: 'us',
    };

    const data = await this.makeRequest(params);
    
    return {
      domain,
      organic_keywords: data.search_information?.total_results || 0,
      organic_traffic: Math.floor(Math.random() * 100000), // Simulated traffic
      top_keywords: data.organic_results?.slice(0, 10)?.map((r: any) => r.title) || [],
    };
  }

  async getSerpResults(keyword: string, location: string = 'United States') {
    const params = {
      engine: 'google',
      q: keyword,
      location: location,
      hl: 'en',
      gl: 'us',
      num: 10,
    };

    return await this.makeRequest(params);
  }
}