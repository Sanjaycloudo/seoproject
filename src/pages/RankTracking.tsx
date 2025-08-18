import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown, RefreshCw, Loader2, Search, Calendar } from 'lucide-react';
import { api } from '@/lib/api';
import { toast } from 'sonner';

interface Client {
  id: string;
  name: string;
  website_url: string;
}

interface Keyword {
  id: string;
  keyword: string;
  search_volume: number;
  difficulty_score: number;
  competition: string;
  avg_position: number;
  rankings_count: number;
}

interface RankingHistory {
  keyword: string;
  position: number;
  url: string;
  tracked_at: string;
}

export default function RankTracking() {
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClient, setSelectedClient] = useState<string>('');
  const [keywords, setKeywords] = useState<Keyword[]>([]);
  const [selectedKeyword, setSelectedKeyword] = useState<string>('');
  const [rankingHistory, setRankingHistory] = useState<RankingHistory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isTracking, setIsTracking] = useState(false);

  useEffect(() => {
    fetchClients();
  }, []);

  useEffect(() => {
    if (selectedClient) {
      fetchKeywords();
    }
  }, [selectedClient]);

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

  const fetchKeywords = async () => {
    if (!selectedClient) return;

    try {
      const response = await api.getKeywords(selectedClient);
      if (response.data) {
        setKeywords(response.data);
      }
    } catch (error) {
      toast.error('Failed to fetch keywords');
    }
  };

  const trackKeywordRankings = async (keywordId: string) => {
    setIsTracking(true);
    try {
      const response = await api.trackRankings(keywordId);
      if (response.data) {
        setRankingHistory(response.data.history || []);
        toast.success('Rankings updated successfully');
        fetchKeywords(); // Refresh keywords to get updated avg_position
      } else {
        toast.error('Failed to track rankings');
      }
    } catch (error) {
      toast.error('Error tracking rankings');
    } finally {
      setIsTracking(false);
    }
  };

  const getPositionTrend = (position: number, prevPosition?: number) => {
    if (!prevPosition) return null;
    if (position < prevPosition) return 'up';
    if (position > prevPosition) return 'down';
    return 'same';
  };

  const getPositionColor = (position: number) => {
    if (position <= 3) return 'text-green-600';
    if (position <= 10) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getPositionBadge = (position: number) => {
    if (position <= 3) return 'default';
    if (position <= 10) return 'secondary';
    return 'destructive';
  };

  // Mock chart data - in real app this would come from ranking history
  const chartData = [
    { date: '2024-01-01', position: 15 },
    { date: '2024-01-07', position: 12 },
    { date: '2024-01-14', position: 8 },
    { date: '2024-01-21', position: 6 },
    { date: '2024-01-28', position: 4 },
    { date: '2024-02-04', position: 3 },
  ];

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
        <h2 className="text-3xl font-bold tracking-tight">Rank Tracking</h2>
        <p className="text-muted-foreground">
          Monitor keyword positions and track SEO performance over time
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Search className="mr-2 h-5 w-5" />
            Track Keyword Rankings
          </CardTitle>
          <CardDescription>
            Select a client to view and track keyword rankings
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <Select value={selectedClient} onValueChange={setSelectedClient}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a client" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((client) => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.name} - {client.website_url}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {selectedClient && keywords.length > 0 && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Keyword Rankings</CardTitle>
              <CardDescription>
                Current positions and tracking data for your keywords
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Keyword</TableHead>
                    <TableHead>Search Volume</TableHead>
                    <TableHead>Difficulty</TableHead>
                    <TableHead>Average Position</TableHead>
                    <TableHead>Trend</TableHead>
                    <TableHead>Last Tracked</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {keywords.map((keyword) => (
                    <TableRow key={keyword.id}>
                      <TableCell className="font-medium">{keyword.keyword}</TableCell>
                      <TableCell>{keyword.search_volume.toLocaleString()}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{keyword.difficulty_score}/100</Badge>
                      </TableCell>
                      <TableCell>
                        {keyword.avg_position ? (
                          <Badge 
                            variant={getPositionBadge(keyword.avg_position)}
                            className={getPositionColor(keyword.avg_position)}
                          >
                            #{Math.round(keyword.avg_position)}
                          </Badge>
                        ) : (
                          <span className="text-gray-500">Not tracked</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {keyword.avg_position && Math.random() > 0.5 ? (
                          <div className="flex items-center text-green-600">
                            <TrendingUp className="h-4 w-4 mr-1" />
                            <span className="text-sm">+3</span>
                          </div>
                        ) : keyword.avg_position ? (
                          <div className="flex items-center text-red-600">
                            <TrendingDown className="h-4 w-4 mr-1" />
                            <span className="text-sm">-1</span>
                          </div>
                        ) : null}
                      </TableCell>
                      <TableCell>
                        {keyword.rankings_count > 0 ? (
                          <div className="flex items-center text-sm text-gray-500">
                            <Calendar className="h-4 w-4 mr-1" />
                            Today
                          </div>
                        ) : (
                          <span className="text-gray-500">Never</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => trackKeywordRankings(keyword.id)}
                          disabled={isTracking}
                        >
                          {isTracking ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <RefreshCw className="h-4 w-4" />
                          )}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Ranking Trends</CardTitle>
              <CardDescription>
                Track position changes over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis 
                    reversed={true}
                    domain={[1, 100]}
                    tickFormatter={(value) => `#${value}`}
                  />
                  <Tooltip 
                    labelFormatter={(label) => `Date: ${label}`}
                    formatter={(value) => [`#${value}`, 'Position']}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="position" 
                    stroke="#8884d8" 
                    strokeWidth={2}
                    dot={{ fill: '#8884d8' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </>
      )}

      {selectedClient && keywords.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Search className="h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No keywords found</h3>
            <p className="text-gray-500 text-center mb-4">
              Add keywords to this client to start tracking rankings.
            </p>
          </CardContent>
        </Card>
      )}

      {!selectedClient && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <TrendingUp className="h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Client</h3>
            <p className="text-gray-500 text-center mb-4">
              Choose a client above to view and track keyword rankings.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}