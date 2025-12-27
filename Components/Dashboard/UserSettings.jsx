import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Save, Bell, Globe, Volume2 } from "lucide-react";
import { toast } from "sonner";

export default function UserSettings({ user }) {
  const [preferences, setPreferences] = useState({
    preferred_language: "english",
    enable_voice: false,
    notification_preferences: {
      email_notifications: true,
      sms_notifications: false,
      case_updates: true
    },
    phone_number: ""
  });

  const queryClient = useQueryClient();

  const { data: userPrefs } = useQuery({
    queryKey: ['userPreferences', user.id],
    queryFn: async () => {
      const prefs = await base44.entities.UserPreferences.filter({ user_id: user.id });
      return prefs.length > 0 ? prefs[0] : null;
    },
    enabled: !!user
  });

  useEffect(() => {
    if (userPrefs) {
      setPreferences(userPrefs);
    }
  }, [userPrefs]);

  const savePreferencesMutation = useMutation({
    mutationFn: async (data) => {
      if (userPrefs) {
        return base44.entities.UserPreferences.update(userPrefs.id, data);
      } else {
        return base44.entities.UserPreferences.create({ ...data, user_id: user.id });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userPreferences'] });
      toast.success("Settings saved successfully!");
    }
  });

  const handleSave = () => {
    savePreferencesMutation.mutate(preferences);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <h2 className="text-2xl font-bold text-slate-900">Settings</h2>

      {/* Language Preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="w-5 h-5" />
            Language Preferences
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="language">Preferred Language</Label>
            <Select 
              value={preferences.preferred_language} 
              onValueChange={(val) => setPreferences({ ...preferences, preferred_language: val })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="english">English</SelectItem>
                <SelectItem value="hindi">हिंदी (Hindi)</SelectItem>
                <SelectItem value="tamil">தமிழ் (Tamil)</SelectItem>
                <SelectItem value="telugu">తెలుగు (Telugu)</SelectItem>
                <SelectItem value="bengali">বাংলা (Bengali)</SelectItem>
                <SelectItem value="marathi">मराठी (Marathi)</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-sm text-slate-500 mt-1">
              This will be used for chatbot interactions
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Voice Preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Volume2 className="w-5 h-5" />
            Voice Features
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Enable Voice Output</Label>
              <p className="text-sm text-slate-500">
                Hear chatbot responses spoken aloud
              </p>
            </div>
            <Switch
              checked={preferences.enable_voice}
              onCheckedChange={(checked) => setPreferences({ ...preferences, enable_voice: checked })}
            />
          </div>
        </CardContent>
      </Card>

      {/* Notification Preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5" />
            Notifications
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Email Notifications</Label>
              <p className="text-sm text-slate-500">
                Receive updates via email
              </p>
            </div>
            <Switch
              checked={preferences.notification_preferences?.email_notifications}
              onCheckedChange={(checked) => setPreferences({
                ...preferences,
                notification_preferences: {
                  ...preferences.notification_preferences,
                  email_notifications: checked
                }
              })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label>SMS Notifications</Label>
              <p className="text-sm text-slate-500">
                Receive updates via SMS
              </p>
            </div>
            <Switch
              checked={preferences.notification_preferences?.sms_notifications}
              onCheckedChange={(checked) => setPreferences({
                ...preferences,
                notification_preferences: {
                  ...preferences.notification_preferences,
                  sms_notifications: checked
                }
              })}
            />
          </div>

          {preferences.notification_preferences?.sms_notifications && (
            <div>
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                value={preferences.phone_number || ""}
                onChange={(e) => setPreferences({ ...preferences, phone_number: e.target.value })}
                placeholder="+91 XXXXX XXXXX"
              />
            </div>
          )}

          <div className="flex items-center justify-between">
            <div>
              <Label>Case Update Alerts</Label>
              <p className="text-sm text-slate-500">
                Get notified when tracked cases are updated
              </p>
            </div>
            <Switch
              checked={preferences.notification_preferences?.case_updates}
              onCheckedChange={(checked) => setPreferences({
                ...preferences,
                notification_preferences: {
                  ...preferences.notification_preferences,
                  case_updates: checked
                }
              })}
            />
          </div>
        </CardContent>
      </Card>

      {/* Account Info */}
      <Card>
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Full Name</Label>
            <Input value={user.full_name} disabled />
          </div>
          <div>
            <Label>Email</Label>
            <Input value={user.email} disabled />
          </div>
          <div>
            <Label>Role</Label>
            <Input value={user.role} disabled className="capitalize" />
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button 
          onClick={handleSave} 
          disabled={savePreferencesMutation.isPending}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Save className="w-4 h-4 mr-2" />
          {savePreferencesMutation.isPending ? "Saving..." : "Save Settings"}
        </Button>
      </div>
    </div>
  );
}