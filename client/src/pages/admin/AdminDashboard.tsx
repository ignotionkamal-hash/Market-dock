import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, LogOut, Package, FileText, Settings } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";

export default function AdminDashboard() {
  const [, navigate] = useLocation();
  const { user, logout } = useAuth();
  const { data: stats, isLoading } = trpc.analytics.getAdminStats.useQuery();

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
            <p className="text-sm text-gray-600">Welcome, {user?.name || "Admin"}</p>
          </div>
          <div className="flex gap-4">
            <Button variant="outline" onClick={() => navigate("/admin/products")}>
              <Package className="w-4 h-4 mr-2" />
              Products
            </Button>
            <Button variant="outline" onClick={() => navigate("/admin/quotations")}>
              <FileText className="w-4 h-4 mr-2" />
              Quotations
            </Button>
            <Button variant="outline" onClick={() => navigate("/admin/settings")}>
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="text-3xl font-bold mb-8">Dashboard Overview</h2>

        {/* Statistics Cards */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <Card className="p-6 border-l-4 border-l-blue-600">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Total Quotes Sent</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stats?.totalQuotes || 0}</p>
                </div>
                <FileText className="w-12 h-12 text-blue-100" />
              </div>
            </Card>

            <Card className="p-6 border-l-4 border-l-yellow-600">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Pending Requests</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stats?.pendingRequests || 0}</p>
                </div>
                <FileText className="w-12 h-12 text-yellow-100" />
              </div>
            </Card>

            <Card className="p-6 border-l-4 border-l-green-600">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Quoted Requests</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stats?.quotedRequests || 0}</p>
                </div>
                <FileText className="w-12 h-12 text-green-100" />
              </div>
            </Card>
          </div>
        )}

        {/* Quick Actions */}
        <Card className="p-8">
          <h3 className="text-xl font-bold mb-6">Quick Actions</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <Button
              onClick={() => navigate("/admin/products")}
              className="bg-blue-600 hover:bg-blue-700 h-12 text-base"
            >
              <Package className="w-5 h-5 mr-2" />
              Manage Products
            </Button>
            <Button
              onClick={() => navigate("/admin/quotations")}
              className="bg-green-600 hover:bg-green-700 h-12 text-base"
            >
              <FileText className="w-5 h-5 mr-2" />
              View Quotations
            </Button>
          </div>
        </Card>

        {/* Information */}
        <Card className="p-8 mt-8 bg-blue-50 border-blue-200">
          <h3 className="text-lg font-bold mb-3">System Information</h3>
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-600">Admin ID</p>
              <p className="font-semibold text-gray-900">{user?.id}</p>
            </div>
            <div>
              <p className="text-gray-600">Email</p>
              <p className="font-semibold text-gray-900">{user?.email}</p>
            </div>
            <div>
              <p className="text-gray-600">Role</p>
              <p className="font-semibold text-gray-900 capitalize">{user?.role}</p>
            </div>
            <div>
              <p className="text-gray-600">Member Since</p>
              <p className="font-semibold text-gray-900">
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A"}
              </p>
            </div>
          </div>
        </Card>
      </main>
    </div>
  );
}
