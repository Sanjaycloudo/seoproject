import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Eye, Plus, Trash2, Loader2, TrendingUp, Globe } from 'lucide-react';
import { api } from '@/lib/api';
import { toast } from 'sonner';

interface Client {
  id: string;
  name: string;
  website_url: string;
}

interface CompetitorData {
  id: string;
  competitor_url: string;
  analysis_data: {
    domain: string;
    organic_keywords: number;
    organic_traffic: number;
    top_keywords: string[];
  };
  keywords_overlap: number;
  created_at: string;
}

export default function CompetitorAnalysis() {
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClient, setSelectedClient] = useState<string>('');
  const [competitorUrl, setCompetitorUrl] = useState('');
  const [competitors, setCompetitors] = useState<CompetitorData[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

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

  const analyzeCompetitor = async () => {
    if (!selectedClient || !competitorUrl) {
      toast.error('Please select a client and enter competitor URL');
      return;
    }

    setIsAnalyzing(true);
    try {
      const response = await api.analyzeCompetitors(selectedClient, [competitorUrl]);
      if (response.data && response.data.length > 0) {
        setCompetitors([response.data[0], ...competitors]);
        setCompetitorUrl('');
        toast.success('Competitor analysis completed');
      } else {
        toast.error('Failed to analyze competitor');
      }
    } catch (error) {
      toast.error('Error during competitor analysis');
    } finally {
      setIsAnalyzing(false);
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
        <h2 className="text-3xl font-bold tracking-tight">Competitor Analysis</h2>
        <p className="text-muted-foreground">
          Analyze competitor SEO performance and discover keyword opportunities
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Eye className="mr-2 h-5 w-5" />
            Add Competitor Analysis
          </CardTitle>
          <CardDescription>
            Analyze competitor websites to understand their SEO strategy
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
                <Label htmlFor="competitor">Competitor URL</Label>
                <Input
                  id="competitor"
                  placeholder="https://competitor.com"
                  value={competitorUrl}
                  onChange={(e) => setCompetitorUrl(e.target.value)}
                />
              </div>
            </div>
            <Button onClick={analyzeCompetitor} disabled={isAnalyzing}>
              {isAnalyzing ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Plus className="mr-2 h-4 w-4" />
              )}
              {isAnalyzing ? 'Analyzing...' : 'Analyze Competitor'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {competitors.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Competitor Analysis Results</CardTitle>
            <CardDescription>
              Compare your competitors' SEO performance
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {competitors.map((competitor) => (
                <div key={competitor.id} className="border rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      <Globe className="h-5 w-5 text-blue-600" />
                      <h3 className="text-lg font-semibold">{competitor.analysis_data.domain}</h3>
                    </div>
                    <Badge variant="outline">
                      {new Date(competitor.created_at).toLocaleDateString()}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <Card>
                      <CardContent className="pt-6">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-blue-600">
                            {competitor.analysis_data.organic_keywords.toLocaleString()}
                          </div>
                          <div className="text-sm text-gray-500">Organic Keywords</div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="pt-6">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-green-600">
                            {competitor.analysis_data.organic_traffic.toLocaleString()}
                          </div>
                          <div className="text-sm text-gray-500">Est. Organic Traffic</div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="pt-6">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-purple-600">
                            {competitor.keywords_overlap}
                          </div>
                          <div className="text-sm text-gray-500">Keyword Overlap</div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {competitor.analysis_data.top_keywords.length > 0 && (
                    <div>
                      <h4 className="text-md font-semibold mb-2">Top Keywords</h4>
                      <div className="flex flex-wrap gap-2">
                        {competitor.analysis_data.top_keywords.slice(0, 10).map((keyword, index) => (
                          <Badge key={index} variant="secondary">
                            {keyword}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {competitors.length === 0 && !isAnalyzing && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Eye className="h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No competitor analysis yet</h3>
            <p className="text-gray-500 text-center mb-4">
              Start by analyzing your first competitor to understand their SEO strategy.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}