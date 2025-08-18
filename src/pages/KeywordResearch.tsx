import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search, Loader2, TrendingUp, Brain, Download } from 'lucide-react';
import { api } from '@/lib/api';
import { toast } from 'sonner';

interface KeywordData {
  keyword: string;
  search_volume: number;
  difficulty: number;
  competition: string;
  cpc: number;
}

export default function KeywordResearch() {
  const [searchTopic, setSearchTopic] = useState('');
  const [keywordCount, setKeywordCount] = useState(10);
  const [keywords, setKeywords] = useState<KeywordData[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const handleResearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTopic.trim()) {
      toast.error('Please enter a topic to research');
      return;
    }

    setIsSearching(true);
    try {
      const response = await api.researchKeywords(searchTopic, keywordCount);
      if (response.data) {
        setKeywords(response.data);
        toast.success(`Found ${response.data.length} keyword suggestions`);
      } else {
        toast.error('Failed to research keywords');
      }
    } catch (error) {
      toast.error('Error during keyword research');
    } finally {
      setIsSearching(false);
    }
  };

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty < 30) return 'bg-green-100 text-green-800';
    if (difficulty < 60) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getCompetitionColor = (competition: string) => {
    switch (competition.toLowerCase()) {
      case 'low': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const exportToCSV = () => {
    if (keywords.length === 0) {
      toast.error('No keywords to export');
      return;
    }

    const csvContent = [
      ['Keyword', 'Search Volume', 'Difficulty', 'Competition', 'CPC'],
      ...keywords.map(k => [k.keyword, k.search_volume, k.difficulty, k.competition, k.cpc])
    ]
      .map(row => row.join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `keyword_research_${searchTopic.replace(/\s+/g, '_')}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    toast.success('Keywords exported to CSV');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Keyword Research</h2>
        <p className="text-muted-foreground">
          Discover high-value keywords with real search volume and difficulty data
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Brain className="mr-2 h-5 w-5" />
            AI-Powered Keyword Discovery
          </CardTitle>
          <CardDescription>
            Use AI to generate keyword suggestions and get real-time SERP data
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleResearch} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <Label htmlFor="topic">Topic or Seed Keyword</Label>
                <Input
                  id="topic"
                  placeholder="e.g., digital marketing, SEO tools, web design"
                  value={searchTopic}
                  onChange={(e) => setSearchTopic(e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="count">Number of Keywords</Label>
                <Input
                  id="count"
                  type="number"
                  min="5"
                  max="50"
                  value={keywordCount}
                  onChange={(e) => setKeywordCount(parseInt(e.target.value))}
                />
              </div>
            </div>
            <Button type="submit" disabled={isSearching}>
              {isSearching ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Search className="mr-2 h-4 w-4" />
              )}
              {isSearching ? 'Researching...' : 'Research Keywords'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {keywords.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Keyword Research Results</CardTitle>
                <CardDescription>
                  {keywords.length} keywords found for "{searchTopic}"
                </CardDescription>
              </div>
              <Button variant="outline" onClick={exportToCSV}>
                <Download className="mr-2 h-4 w-4" />
                Export CSV
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Keyword</TableHead>
                  <TableHead>Search Volume</TableHead>
                  <TableHead>Difficulty</TableHead>
                  <TableHead>Competition</TableHead>
                  <TableHead>CPC</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {keywords.map((keyword, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">{keyword.keyword}</TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <TrendingUp className="mr-1 h-4 w-4 text-blue-500" />
                        {keyword.search_volume.toLocaleString()}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getDifficultyColor(keyword.difficulty)}>
                        {keyword.difficulty}/100
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getCompetitionColor(keyword.competition)}>
                        {keyword.competition}
                      </Badge>
                    </TableCell>
                    <TableCell>${keyword.cpc.toFixed(2)}</TableCell>
                    <TableCell>
                      <Button size="sm" variant="outline">
                        Add to Campaign
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {keywords.length === 0 && !isSearching && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Search className="h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Start Your Keyword Research</h3>
            <p className="text-gray-500 text-center mb-4">
              Enter a topic or seed keyword above to discover valuable keyword opportunities with real search data.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}