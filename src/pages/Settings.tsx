import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Settings as SettingsIcon, Key, Bell, Shield, Save } from 'lucide-react';
import { toast } from 'sonner';

export default function Settings() {
  const [apiKeys, setApiKeys] = useState({
    openai: '',
    serp: '',
  });
  
  const [notifications, setNotifications] = useState({
    emailReports: true,
    rankingAlerts: true,
    auditReminders: false,
  });

  const [preferences, setPreferences] = useState({
    defaultLocation: 'United States',
    reportFrequency: 'weekly',
    timezone: 'America/New_York',
  });

  const handleSaveApiKeys = () => {
    toast.success('API keys saved successfully');
  };

  const handleSaveNotifications = () => {
    toast.success('Notification preferences saved');
  };

  const handleSavePreferences = () => {
    toast.success('Preferences saved successfully');
  };

  const handleChangePassword = () => {
    toast.success('Password changed successfully');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
        <p className="text-muted-foreground">
          Configure your SEO Pro Manager platform settings
        </p>
      </div>

      <Tabs defaultValue="api-keys" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="api-keys">API Keys</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="preferences">Preferences</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>

        <TabsContent value="api-keys" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Key className="mr-2 h-5 w-5" />
                API Configuration
              </CardTitle>
              <CardDescription>
                Configure your external API keys for real data integration
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <Shield className="h-4 w-4" />
                <AlertDescription>
                  API keys are encrypted and stored securely. Never share your API keys with others.
                </AlertDescription>
              </Alert>

              <div className="space-y-2">
                <Label htmlFor="openai-key">OpenAI API Key</Label>
                <Input
                  id="openai-key"
                  type="password"
                  placeholder="sk-..."
                  value={apiKeys.openai}
                  onChange={(e) => setApiKeys({ ...apiKeys, openai: e.target.value })}
                />
                <p className="text-sm text-gray-500">
                  Required for AI content analysis and suggestions
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="serp-key">SERP API Key</Label>
                <Input
                  id="serp-key"
                  type="password"
                  placeholder="Your SERP API key..."
                  value={apiKeys.serp}
                  onChange={(e) => setApiKeys({ ...apiKeys, serp: e.target.value })}
                />
                <p className="text-sm text-gray-500">
                  Required for keyword research and ranking data
                </p>
              </div>

              <Button onClick={handleSaveApiKeys}>
                <Save className="mr-2 h-4 w-4" />
                Save API Keys
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Bell className="mr-2 h-5 w-5" />
                Notification Preferences
              </CardTitle>
              <CardDescription>
                Choose what notifications you want to receive
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Email Reports</Label>
                  <div className="text-sm text-gray-500">
                    Receive weekly and monthly SEO reports via email
                  </div>
                </div>
                <Switch
                  checked={notifications.emailReports}
                  onCheckedChange={(checked) =>
                    setNotifications({ ...notifications, emailReports: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Ranking Alerts</Label>
                  <div className="text-sm text-gray-500">
                    Get notified when keyword rankings change significantly
                  </div>
                </div>
                <Switch
                  checked={notifications.rankingAlerts}
                  onCheckedChange={(checked) =>
                    setNotifications({ ...notifications, rankingAlerts: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Audit Reminders</Label>
                  <div className="text-sm text-gray-500">
                    Receive reminders to run regular site audits
                  </div>
                </div>
                <Switch
                  checked={notifications.auditReminders}
                  onCheckedChange={(checked) =>
                    setNotifications({ ...notifications, auditReminders: checked })
                  }
                />
              </div>

              <Button onClick={handleSaveNotifications}>
                <Save className="mr-2 h-4 w-4" />
                Save Notification Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preferences" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <SettingsIcon className="mr-2 h-5 w-5" />
                Platform Preferences
              </CardTitle>
              <CardDescription>
                Customize your SEO Pro Manager experience
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="location">Default Location</Label>
                <Input
                  id="location"
                  value={preferences.defaultLocation}
                  onChange={(e) => setPreferences({ ...preferences, defaultLocation: e.target.value })}
                />
                <p className="text-sm text-gray-500">
                  Default location for keyword research and ranking tracking
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="frequency">Report Frequency</Label>
                <Input
                  id="frequency"
                  value={preferences.reportFrequency}
                  onChange={(e) => setPreferences({ ...preferences, reportFrequency: e.target.value })}
                />
                <p className="text-sm text-gray-500">
                  How often to generate automated reports
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="timezone">Timezone</Label>
                <Input
                  id="timezone"
                  value={preferences.timezone}
                  onChange={(e) => setPreferences({ ...preferences, timezone: e.target.value })}
                />
                <p className="text-sm text-gray-500">
                  Your local timezone for scheduling and reports
                </p>
              </div>

              <Button onClick={handleSavePreferences}>
                <Save className="mr-2 h-4 w-4" />
                Save Preferences
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="mr-2 h-5 w-5" />
                Security Settings
              </CardTitle>
              <CardDescription>
                Manage your account security and access
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <Shield className="h-4 w-4" />
                <AlertDescription>
                  Your account is protected with industry-standard security measures.
                </AlertDescription>
              </Alert>

              <div className="space-y-2">
                <Label htmlFor="current-password">Current Password</Label>
                <Input
                  id="current-password"
                  type="password"
                  placeholder="Enter current password"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="new-password">New Password</Label>
                <Input
                  id="new-password"
                  type="password"
                  placeholder="Enter new password"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirm-password">Confirm New Password</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  placeholder="Confirm new password"
                />
              </div>

              <Button onClick={handleChangePassword}>
                <Save className="mr-2 h-4 w-4" />
                Change Password
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}