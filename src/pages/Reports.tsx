import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { FileText, Download, Calendar, Loader2, Plus } from 'lucide-react';
import { api } from '@/lib/api';
import { toast } from 'sonner';

interface Client {
  id: string;
  name: string;
  website_url: string;
}

interface Report {
  id: string;
  report_type: string;
  report_data: {
    keywords?: Array<{ id: string; keyword: string; position?: number }>;
    audits?: Array<{ id: string; score: number; issues_found: number }>;
    rankings?: Array<{ keyword: string; position: number; date: string }>;
  };
  created_at: string;
  client_name?: string;
}

export default function Reports() {
  const [clients, setClients] = useState<Client[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [selectedClient, setSelectedClient] = useState<string>('');
  const [selectedReportType, setSelectedReportType] = useState<string>('monthly');
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const clientsResponse = await api.getClients();
      if (clientsResponse.data) {
        setClients(clientsResponse.data);
      }
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setIsLoading(false);
    }
  };

  const generateReport = async () => {
    if (!selectedClient) {
      toast.error('Please select a client');
      return;
    }

    setIsGenerating(true);
    try {
      const response = await api.generateReport(selectedClient, selectedReportType);
      if (response.data) {
        const clientName = clients.find(c => c.id === selectedClient)?.name || 'Unknown';
        const newReport = { ...response.data, client_name: clientName };
        setReports([newReport, ...reports]);
        toast.success('Report generated successfully');
      } else {
        toast.error('Failed to generate report');
      }
    } catch (error) {
      toast.error('Error generating report');
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadReport = (report: Report) => {
    const reportContent = {
      client: report.client_name,
      type: report.report_type,
      generated_at: report.created_at,
      data: report.report_data,
    };

    const blob = new Blob([JSON.stringify(reportContent, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `seo_report_${report.report_type}_${new Date(report.created_at).toISOString().split('T')[0]}.json`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    toast.success('Report downloaded');
  };

  const getReportTypeBadge = (type: string) => {
    switch (type) {
      case 'weekly': return 'default';
      case 'monthly': return 'secondary';
      case 'quarterly': return 'outline';
      default: return 'outline';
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
        <h2 className="text-3xl font-bold tracking-tight">Reports</h2>
        <p className="text-muted-foreground">
          Generate comprehensive SEO reports with real data
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <FileText className="mr-2 h-5 w-5" />
            Generate New Report
          </CardTitle>
          <CardDescription>
            Create detailed SEO performance reports for your clients
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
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
              <Select value={selectedReportType} onValueChange={setSelectedReportType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="weekly">Weekly Report</SelectItem>
                  <SelectItem value="monthly">Monthly Report</SelectItem>
                  <SelectItem value="quarterly">Quarterly Report</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={generateReport} disabled={isGenerating}>
              {isGenerating ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Plus className="mr-2 h-4 w-4" />
              )}
              {isGenerating ? 'Generating...' : 'Generate Report'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {reports.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Generated Reports</CardTitle>
            <CardDescription>
              Download and manage your SEO reports
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Client</TableHead>
                  <TableHead>Report Type</TableHead>
                  <TableHead>Generated</TableHead>
                  <TableHead>Keywords</TableHead>
                  <TableHead>Audits</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reports.map((report) => (
                  <TableRow key={report.id}>
                    <TableCell className="font-medium">{report.client_name}</TableCell>
                    <TableCell>
                      <Badge variant={getReportTypeBadge(report.report_type)}>
                        {report.report_type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <Calendar className="mr-1 h-4 w-4 text-gray-500" />
                        {new Date(report.created_at).toLocaleDateString()}
                      </div>
                    </TableCell>
                    <TableCell>
                      {report.report_data.keywords?.length || 0}
                    </TableCell>
                    <TableCell>
                      {report.report_data.audits?.length || 0}
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => downloadReport(report)}
                      >
                        <Download className="mr-2 h-4 w-4" />
                        Download
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {reports.length === 0 && !isGenerating && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No reports generated yet</h3>
            <p className="text-gray-500 text-center mb-4">
              Generate your first SEO report to track client performance.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}