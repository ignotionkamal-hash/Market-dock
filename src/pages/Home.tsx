import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { ShoppingCart, Lock, BarChart3 } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="text-2xl font-bold text-blue-600">QuotationPro</div>
          <Button onClick={() => window.location.href = getLoginUrl()}>
            Sign In
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Professional Product Quotation System
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Streamline your quotation process with our intuitive platform. Customers browse products, request quotes, and admins respond with detailed pricing.
          </p>
          <Button 
            size="lg" 
            onClick={() => window.location.href = getLoginUrl()}
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-6 text-lg"
          >
            Get Started
          </Button>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mt-16">
          <div className="bg-white p-8 rounded-lg shadow-md">
            <ShoppingCart className="w-12 h-12 text-blue-600 mb-4" />
            <h3 className="text-xl font-semibold mb-3">Easy Product Browsing</h3>
            <p className="text-gray-600">
              Browse our complete product catalog, search by category, and add items to your quote request with just a few clicks.
            </p>
          </div>

          <div className="bg-white p-8 rounded-lg shadow-md">
            <Lock className="w-12 h-12 text-blue-600 mb-4" />
            <h3 className="text-xl font-semibold mb-3">Secure & Private</h3>
            <p className="text-gray-600">
              Role-based access control ensures customers only see their own quotes and admins have full control over the system.
            </p>
          </div>

          <div className="bg-white p-8 rounded-lg shadow-md">
            <BarChart3 className="w-12 h-12 text-blue-600 mb-4" />
            <h3 className="text-xl font-semibold mb-3">Admin Analytics</h3>
            <p className="text-gray-600">
              Track pending requests, monitor quote responses, and manage your product catalog from a comprehensive admin dashboard.
            </p>
          </div>
        </div>

        {/* How It Works */}
        <div className="mt-20 bg-white p-12 rounded-lg shadow-md">
          <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="bg-blue-600 text-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 text-lg font-bold">
                1
              </div>
              <h4 className="font-semibold mb-2">Sign Up</h4>
              <p className="text-gray-600 text-sm">Create your customer account or admin login</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-600 text-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 text-lg font-bold">
                2
              </div>
              <h4 className="font-semibold mb-2">Browse Products</h4>
              <p className="text-gray-600 text-sm">Explore our catalog and add items to your quote</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-600 text-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 text-lg font-bold">
                3
              </div>
              <h4 className="font-semibold mb-2">Submit Request</h4>
              <p className="text-gray-600 text-sm">Send your quote request to our admin team</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-600 text-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 text-lg font-bold">
                4
              </div>
              <h4 className="font-semibold mb-2">Receive Quote</h4>
              <p className="text-gray-600 text-sm">Get detailed pricing and download your quote</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p>&copy; 2026 QuotationPro. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
