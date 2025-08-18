import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield, Play, CheckCircle, AlertTriangle, XCircle, Loader2 } from 'lucide-react';
import { api } from '@/lib/api';
import { toast } from 'sonner';

interface Client {
  id: string;
  name: string;
  website_url: string;
}

interface AuditResult {
  id: string;
  score: number;
  issues_found: number;
  audit_data: {
    issues?: string[];
    technical_details?: {
      title_length: number;
      meta_description_length: number;
      h1_count: number;
      images_without_alt: number;
      load_time: number;
    };
  };
  recommendations: string[];
  created_at: string;
}

export default function SiteAudits() {
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClient, setSelectedClient] = useState<string>('');
  const [auditResult, setAuditResult] = useState<AuditResult | null>(null);
  const [isAuditing, setIsAuditing] = useState(false);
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

  const runAudit = async () => {
    if (!selectedClient) {
      toast.error('Please select a client to audit');
      return;
    }

    setIsAuditing(true);
    try {
      const response = await api.auditSite(selectedClient);
      if (response.data) {
        setAuditResult(response.data);
        toast.success('Site audit completed successfully');
      } else {
        toast.error('Failed to complete site audit');
      }
    } catch (error) {
      toast.error('Error during site audit');
    } finally {
      setIsAuditing(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBadgeVariant = (score: number) => {
    if (score >= 80) return 'default';
    if (score >= 60) return 'secondary';
    return 'destructive';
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
        <h2 className="text-3xl font-bold tracking-tight">Site Audits</h2>
        <p className="text-muted-foreground">
          Comprehensive technical SEO analysis with real-time data
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Shield className="mr-2 h-5 w-5" />
            Run Technical SEO Audit
          </CardTitle>
          <CardDescription>
            Analyze website performance, structure, and SEO factors
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <Select value={selectedClient} onValueChange={setSelectedClient}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a client to audit" />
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
            <Button onClick={runAudit} disabled={isAuditing || !selectedClient}>
              {isAuditing ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Play className="mr-2 h-4 w-4" />
              )}
              {isAuditing ? 'Auditing...' : 'Run Audit'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {auditResult && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Audit Results</CardTitle>
              <CardDescription>
                Completed on {new Date(auditResult.created_at).toLocaleString()}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className={`text-4xl font-bold ${getScoreColor(auditResult.score)}`}>
                    {auditResult.score}
                  </div>
                  <div className="text-sm text-gray-500">Overall Score</div>
                  <Progress value={auditResult.score} className="mt-2" />
                </div>
                <div className="text-center">
                  <div className="text-4xl font-bold text-red-600">
                    {auditResult.issues_found}
                  </div>
                  <div className="text-sm text-gray-500">Issues Found</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-bold text-blue-600">
                    {auditResult.recommendations.length}
                  </div>
                  <div className="text-sm text-gray-500">Recommendations</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {auditResult.audit_data.issues && auditResult.audit_data.issues.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <AlertTriangle className="mr-2 h-5 w-5 text-red-500" />
                  Issues Found
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {auditResult.audit_data.issues.map((issue: string, index: number) => (
                    <Alert key={index} variant="destructive">
                      <XCircle className="h-4 w-4" />
                      <AlertDescription>{issue}</AlertDescription>
                    </Alert>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <CheckCircle className="mr-2 h-5 w-5 text-green-500" />
                Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {auditResult.recommendations.map((recommendation, index) => (
                  <Alert key={index}>
                    <CheckCircle className="h-4 w-4" />
                    <AlertDescription>{recommendation}</AlertDescription>
                  </Alert>
                ))}
              </div>
            </CardContent>
          </Card>

          {auditResult.audit_data.technical_details && (
            <Card>
              <CardHeader>
                <CardTitle>Technical Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Title Length:</span>
                      <Badge variant={auditResult.audit_data.technical_details.title_length > 60 ? 'destructive' : 'default'}>
                        {auditResult.audit_data.technical_details.title_length} chars
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Meta Description:</span>
                      <Badge variant={auditResult.audit_data.technical_details.meta_description_length > 160 ? 'destructive' : 'default'}>
                        {auditResult.audit_data.technical_details.meta_description_length} chars
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">H1 Tags:</span>
                      <Badge variant={auditResult.audit_data.technical_details.h1_count === 1 ? 'default' : 'destructive'}>
                        {auditResult.audit_data.technical_details.h1_count} found
                      </Badge>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Images without Alt:</span>
                      <Badge variant={auditResult.audit_data.technical_details.images_without_alt === 0 ? 'default' : 'destructive'}>
                        {auditResult.audit_data.technical_details.images_without_alt}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Load Time:</span>
                      <Badge variant={auditResult.audit_data.technical_details.load_time < 3000 ? 'default' : 'destructive'}>
                        {(auditResult.audit_data.technical_details.load_time / 1000).toFixed(1)}s
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {!auditResult && !isAuditing && clients.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Shield className="h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No clients available</h3>
            <p className="text-gray-500 text-center mb-4">
              Add a client first to run technical SEO audits.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}