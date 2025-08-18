import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Brain, Sparkles, Copy, CheckCircle, Loader2, Lightbulb } from 'lucide-react';
import { api } from '@/lib/api';
import { toast } from 'sonner';

interface Client {
  id: string;
  name: string;
  website_url: string;
}

interface ContentSuggestion {
  type: string;
  original: string;
  suggested: string;
  reason: string;
}

interface SEOAnalysis {
  score: number;
  issues: string[];
  recommendations: string[];
  content_suggestions: ContentSuggestion[];
}

export default function AIContentAssistant() {
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClient, setSelectedClient] = useState<string>('');
  const [content, setContent] = useState('');
  const [targetKeyword, setTargetKeyword] = useState('');
  const [pageUrl, setPageUrl] = useState('');
  const [analysis, setAnalysis] = useState<SEOAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      const response = await api.getClients();
      if (response.data) {
        setClients(response.data);
      }
    } catch (error) {
      toast.error('Failed to fetch clients');
    } finally {
      setIsLoading(false);
    }
  };

  const analyzeContent = async () => {
    if (!selectedClient || !content || !targetKeyword) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsAnalyzing(true);
    try {
      const response = await api.generateContentSuggestions(selectedClient, {
        page_url: pageUrl,
        content,
        target_keyword: targetKeyword,
      });

      if (response.data) {
        setAnalysis(response.data.analysis);
        toast.success('Content analysis completed');
      } else {
        toast.error('Failed to analyze content');
      }
    } catch (error) {
      toast.error('Error during content analysis');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const copyToClipboard = async (text: string, index: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      toast.success('Copied to clipboard');
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (error) {
      toast.error('Failed to copy to clipboard');
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getSuggestionIcon = (type: string) => {
    switch (type) {
      case 'title': return '📝';
      case 'meta_description': return '📄';
      case 'heading': return '📋';
      case 'content': return '✍️';
      default: return '💡';
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-32">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">AI Content Assistant</h2>
        <p className="text-muted-foreground">
          Get AI-powered content optimization suggestions using OpenAI
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Brain className="mr-2 h-5 w-5" />
            Content Analysis & Optimization
          </CardTitle>
          <CardDescription>
            Analyze your content and get AI-powered suggestions for better SEO performance
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="client">Select Client</Label>
                <Select value={selectedClient} onValueChange={setSelectedClient}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a client" />
                  </SelectTrigger>
                  <SelectContent>
                    {clients.map((client) => (
                      <SelectItem key={client.id} value={client.id}>
                        {client.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="keyword">Target Keyword</Label>
                <Input
                  id="keyword"
                  placeholder="e.g., digital marketing services"
                  value={targetKeyword}
                  onChange={(e) => setTargetKeyword(e.target.value)}
                  required
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="url">Page URL (Optional)</Label>
              <Input
                id="url"
                placeholder="https://example.com/page"
                value={pageUrl}
                onChange={(e) => setPageUrl(e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="content">Content to Analyze</Label>
              <Textarea
                id="content"
                placeholder="Paste your content here (page content, blog post, meta descriptions, etc.)"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={8}
                required
              />
            </div>

            <Button onClick={analyzeContent} disabled={isAnalyzing}>
              {isAnalyzing ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="mr-2 h-4 w-4" />
              )}
              {isAnalyzing ? 'Analyzing...' : 'Analyze Content'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {analysis && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>SEO Analysis Results</CardTitle>
              <CardDescription>
                AI-powered analysis of your content for "{targetKeyword}"
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center mb-6">
                <div className={`text-4xl font-bold ${getScoreColor(analysis.score)}`}>
                  {analysis.score}/100
                </div>
                <div className="text-sm text-gray-500">SEO Score</div>
              </div>

              <Tabs defaultValue="suggestions" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="suggestions">Suggestions</TabsTrigger>
                  <TabsTrigger value="issues">Issues</TabsTrigger>
                  <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
                </TabsList>

                <TabsContent value="suggestions" className="space-y-4">
                  <div className="grid gap-4">
                    {analysis.content_suggestions.map((suggestion, index) => (
                      <Card key={index}>
                        <CardHeader>
                          <CardTitle className="text-lg flex items-center">
                            <span className="mr-2">{getSuggestionIcon(suggestion.type)}</span>
                            {suggestion.type.replace('_', ' ').toUpperCase()}
                          </CardTitle>
                          <CardDescription>{suggestion.reason}</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            <div>
                              <Label className="text-sm font-medium text-red-600">Original:</Label>
                              <div className="p-3 bg-red-50 rounded-md text-sm">
                                {suggestion.original}
                              </div>
                            </div>
                            <div>
                              <Label className="text-sm font-medium text-green-600">Suggested:</Label>
                              <div className="p-3 bg-green-50 rounded-md text-sm relative">
                                {suggestion.suggested}
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="absolute top-2 right-2"
                                  onClick={() => copyToClipboard(suggestion.suggested, index)}
                                >
                                  {copiedIndex === index ? (
                                    <CheckCircle className="h-4 w-4" />
                                  ) : (
                                    <Copy className="h-4 w-4" />
                                  )}
                                </Button>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="issues" className="space-y-3">
                  {analysis.issues.map((issue, index) => (
                    <div key={index} className="flex items-start space-x-3 p-3 bg-red-50 rounded-md">
                      <div className="text-red-500 mt-0.5">⚠️</div>
                      <span className="text-sm">{issue}</span>
                    </div>
                  ))}
                </TabsContent>

                <TabsContent value="recommendations" className="space-y-3">
                  {analysis.recommendations.map((recommendation, index) => (
                    <div key={index} className="flex items-start space-x-3 p-3 bg-blue-50 rounded-md">
                      <Lightbulb className="h-4 w-4 text-blue-500 mt-0.5" />
                      <span className="text-sm">{recommendation}</span>
                    </div>
                  ))}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      )}

      {!analysis && !isAnalyzing && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Brain className="h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Ready for AI Analysis</h3>
            <p className="text-gray-500 text-center mb-4">
              Paste your content above and get AI-powered optimization suggestions.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}