import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LogOut, ArrowLeft } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";

export default function AdminSettings() {
  const [, navigate] = useLocation();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-blue-600">QuotationPro Admin</h1>
            <p className="text-sm text-gray-600">Settings</p>
          </div>
          <div className="flex gap-4">
            <Button variant="outline" onClick={() => navigate("/admin")}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="text-3xl font-bold mb-8">Admin Settings</h2>

        {/* Admin Information */}
        <Card className="p-8 mb-8">
          <h3 className="text-xl font-bold mb-6">Admin Account</h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <p className="text-gray-600 text-sm font-medium">Admin ID</p>
              <p className="text-lg font-semibold text-gray-900 mt-1">{user?.id}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm font-medium">Email</p>
              <p className="text-lg font-semibold text-gray-900 mt-1">{user?.email}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm font-medium">Name</p>
              <p className="text-lg font-semibold text-gray-900 mt-1">{user?.name}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm font-medium">Role</p>
              <p className="text-lg font-semibold text-gray-900 capitalize mt-1">{user?.role}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm font-medium">Member Since</p>
              <p className="text-lg font-semibold text-gray-900 mt-1">
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A"}
              </p>
            </div>
            <div>
              <p className="text-gray-600 text-sm font-medium">Last Sign In</p>
              <p className="text-lg font-semibold text-gray-900 mt-1">
                {user?.lastSignedIn ? new Date(user.lastSignedIn).toLocaleDateString() : "N/A"}
              </p>
            </div>
          </div>
        </Card>

        {/* System Settings */}
        <Card className="p-8 mb-8">
          <h3 className="text-xl font-bold mb-6">System Settings</h3>
          <div className="space-y-6">
            <div className="pb-6 border-b">
              <h4 className="font-semibold mb-2">Email Notifications</h4>
              <p className="text-gray-600 text-sm mb-4">
                Email notification settings are coming soon. You will be able to configure when to receive notifications about new quote requests.
              </p>
              <Button disabled variant="outline">
                Configure Email Settings (Coming Soon)
              </Button>
            </div>

            <div className="pb-6 border-b">
              <h4 className="font-semibold mb-2">Quote Numbering</h4>
              <p className="text-gray-600 text-sm mb-4">
                Quotes are automatically numbered in the format QT-YYYY-###. For example: QT-2026-001, QT-2026-002, etc.
              </p>
              <p className="text-sm text-blue-600 font-medium">Current Format: QT-YYYY-###</p>
            </div>

            <div>
              <h4 className="font-semibold mb-2">System Information</h4>
              <div className="space-y-2 text-sm">
                <p><span className="text-gray-600">System Version:</span> <span className="font-medium">1.0.0</span></p>
                <p><span className="text-gray-600">Database:</span> <span className="font-medium">MySQL</span></p>
                <p><span className="text-gray-600">Last Updated:</span> <span className="font-medium">January 23, 2026</span></p>
              </div>
            </div>
          </div>
        </Card>

        {/* Manage Credentials */}
        <Card className="p-8 bg-blue-50 border-blue-200">
          <h3 className="text-xl font-bold mb-4">Manage Admin Credentials</h3>
          <p className="text-gray-700 mb-4">
            To change your admin password or manage other credentials, please contact the system administrator.
          </p>
          <Button disabled variant="outline">
            Change Password (Coming Soon)
          </Button>
        </Card>
      </main>
    </div>
  );
}
