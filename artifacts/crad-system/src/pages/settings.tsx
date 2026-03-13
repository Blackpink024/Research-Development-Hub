import { Settings as SettingsIcon, Save, Shield, Bell, Palette, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

export default function Settings() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-display">System Settings</h1>
        <p className="text-muted-foreground">Configure global application preferences and rules.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Settings Navigation Sidebar */}
        <div className="md:col-span-1 space-y-1">
          <Button variant="secondary" className="w-full justify-start font-medium bg-primary/10 text-primary">
            <Globe className="w-4 h-4 mr-2" /> General
          </Button>
          <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:bg-gray-100">
            <Shield className="w-4 h-4 mr-2" /> Security & Access
          </Button>
          <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:bg-gray-100">
            <Bell className="w-4 h-4 mr-2" /> Notifications
          </Button>
          <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:bg-gray-100">
            <Palette className="w-4 h-4 mr-2" /> Appearance
          </Button>
        </div>

        {/* Settings Content Area */}
        <div className="md:col-span-3 space-y-6">
          <Card className="shadow-sm border-border/50">
            <CardHeader>
              <CardTitle className="font-display flex items-center gap-2">
                <SettingsIcon className="w-5 h-5 text-primary" /> General Configuration
              </CardTitle>
              <CardDescription>Update fundamental system information.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Institution Name</label>
                <Input defaultValue="Center for Research and Development" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Support Email</label>
                <Input defaultValue="crad-support@university.edu" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Default Currency</label>
                  <Input defaultValue="USD ($)" disabled />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Timezone</label>
                  <Input defaultValue="UTC-08:00 (Pacific Time)" disabled />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm border-border/50">
            <CardHeader>
              <CardTitle className="font-display flex items-center gap-2">
                <Bell className="w-5 h-5 text-primary" /> Automated Alerts
              </CardTitle>
              <CardDescription>Manage when the system sends automated emails.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between py-2">
                <div>
                  <p className="font-medium text-foreground">New Clearance Request</p>
                  <p className="text-sm text-muted-foreground">Notify admins when a new request is submitted</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between py-2 border-t border-border/50">
                <div>
                  <p className="font-medium text-foreground">Payment Verification</p>
                  <p className="text-sm text-muted-foreground">Notify researcher when payment is approved</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between py-2 border-t border-border/50">
                <div>
                  <p className="font-medium text-foreground">Review Completion</p>
                  <p className="text-sm text-muted-foreground">Notify all parties when review is finalized</p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end pt-4">
            <Button className="bg-primary hover:bg-primary/90 text-white shadow-md w-full sm:w-auto">
              <Save className="w-4 h-4 mr-2" /> Save Changes
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
