import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Loader2, Download, LogOut, ArrowLeft } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { format } from "date-fns";

export default function CustomerDashboard() {
  const [, navigate] = useLocation();
  const { user, logout } = useAuth();
  const [selectedTab, setSelectedTab] = useState("pending");

  const { data: cartItems = [] } = trpc.cart.list.useQuery();
  const { data: quoteRequests = [], isLoading } = trpc.quoteRequests.listByCustomer.useQuery();
  const { mutate: submitRequest, isPending: isSubmitting } = trpc.quoteRequests.create.useMutation({
    onSuccess: () => {
      toast.success("Quote request submitted successfully!");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const handleSubmitRequest = () => {
    if (cartItems.length === 0) {
      toast.error("Your cart is empty. Please add products first.");
      return;
    }
    submitRequest();
  };

  const pendingRequests = quoteRequests.filter(req => req.status === "pending");
  const receivedQuotes = quoteRequests.filter(req => req.quote);
  const archivedRequests = quoteRequests.filter(req => req.status === "archived");

  const handleDownloadPDF = (quoteId: number) => {
    toast.info("PDF download feature coming soon");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-blue-600">QuotationPro</h1>
            <p className="text-sm text-gray-600">My Quotations</p>
          </div>
          <div className="flex gap-4">
            <Button variant="outline" onClick={() => navigate("/catalog")}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Catalog
            </Button>
            <Button variant="outline" onClick={() => navigate("/profile")}>
              Profile
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Cart Section */}
        <Card className="mb-8 p-6 bg-blue-50 border-blue-200">
          <h3 className="font-semibold text-lg mb-4">Shopping Cart ({cartItems.length} items)</h3>
          {cartItems.length === 0 ? (
            <p className="text-gray-600 mb-4">Your cart is empty. Add products from the catalog to get started.</p>
          ) : (
            <div className="space-y-2 mb-4">
              {cartItems.map(item => (
                <div key={item.id} className="flex justify-between items-center text-sm">
                  <span>{item.product?.name} - Qty: {item.quantity}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      // Remove from cart logic would go here
                      toast.info("Remove functionality coming soon");
                    }}
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          )}
          <Button
            onClick={handleSubmitRequest}
            disabled={isSubmitting || cartItems.length === 0}
            className="bg-blue-600 hover:bg-blue-700 w-full"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit Quote Request"
            )}
          </Button>
        </Card>

        {/* Quotations Tabs */}
        <Card>
          <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
            <TabsList className="w-full justify-start border-b rounded-none bg-transparent p-0">
              <TabsTrigger value="pending" className="rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600">
                Pending Requests
                {pendingRequests.length > 0 && (
                  <Badge className="ml-2 bg-yellow-100 text-yellow-800">{pendingRequests.length}</Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="received" className="rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600">
                Received Quotes
                {receivedQuotes.length > 0 && (
                  <Badge className="ml-2 bg-green-100 text-green-800">{receivedQuotes.length}</Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="history" className="rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600">
                History
              </TabsTrigger>
            </TabsList>

            {/* Pending Requests Tab */}
            <TabsContent value="pending" className="p-6">
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                </div>
              ) : pendingRequests.length === 0 ? (
                <p className="text-center text-gray-600 py-8">No pending requests. Submit a quote request to get started!</p>
              ) : (
                <div className="space-y-4">
                  {pendingRequests.map(req => (
                    <Card key={req.id} className="p-4 border-l-4 border-l-yellow-500">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 className="font-semibold">Request #{req.id}</h4>
                          <p className="text-sm text-gray-600">{format(new Date(req.createdAt), "MMM d, yyyy")}</p>
                        </div>
                        <Badge variant="outline" className="bg-yellow-50">Pending</Badge>
                      </div>
                      <div className="text-sm">
                        <p className="font-medium mb-2">Items requested:</p>
                        <ul className="list-disc list-inside space-y-1 text-gray-600">
                          {req.items.map(item => (
                            <li key={item.id}>{item.product?.name} - Qty: {item.quantity}</li>
                          ))}
                        </ul>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Received Quotes Tab */}
            <TabsContent value="received" className="p-6">
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                </div>
              ) : receivedQuotes.length === 0 ? (
                <p className="text-center text-gray-600 py-8">No quotes received yet. Your pending requests are being reviewed.</p>
              ) : (
                <div className="space-y-4">
                  {receivedQuotes.map(req => (
                    <Card key={req.id} className="p-4 border-l-4 border-l-green-500">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 className="font-semibold">Quote {req.quote?.quoteNumber}</h4>
                          <p className="text-sm text-gray-600">{format(new Date(req.quote?.createdAt || new Date()), "MMM d, yyyy")}</p>
                        </div>
                        <Badge className="bg-green-100 text-green-800">Quoted</Badge>
                      </div>
                      <div className="grid md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-sm font-medium text-gray-600">Items:</p>
                          <ul className="text-sm space-y-1 mt-1">
                            {(req.quote as any)?.items?.map((item: any) => (
                              <li key={item.id} className="text-gray-700">
                                {item.product?.name} - {item.quantity} × ${item.unitPrice} = ${item.subtotal}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="bg-gray-50 p-3 rounded">
                          <p className="text-sm text-gray-600">Subtotal: ${(req.quote as any)?.items?.reduce((sum: number, item: any) => sum + parseFloat(item.subtotal), 0).toFixed(2)}</p>
                          {parseFloat(req.quote?.deliveryCharge || "0") > 0 && (
                            <p className="text-sm text-gray-600">Delivery: ${req.quote?.deliveryCharge}</p>
                          )}
                          {parseFloat(req.quote?.tax || "0") > 0 && (
                            <p className="text-sm text-gray-600">Tax: ${req.quote?.tax}</p>
                          )}
                          {parseFloat(req.quote?.discount || "0") > 0 && (
                            <p className="text-sm text-gray-600">Discount: -${req.quote?.discount}</p>
                          )}
                          <p className="text-lg font-bold text-blue-600 mt-2">Total: ${req.quote?.total}</p>
                        </div>
                      </div>
                      {req.quote?.adminNotes && (
                        <div className="bg-blue-50 p-3 rounded mb-4">
                          <p className="text-sm font-medium text-gray-700">Admin Notes:</p>
                          <p className="text-sm text-gray-600 mt-1">{req.quote.adminNotes}</p>
                        </div>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDownloadPDF(req.quote?.id || 0)}
                        className="gap-2"
                      >
                        <Download className="w-4 h-4" />
                        Download PDF
                      </Button>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* History Tab */}
            <TabsContent value="history" className="p-6">
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                </div>
              ) : archivedRequests.length === 0 ? (
                <p className="text-center text-gray-600 py-8">No archived requests.</p>
              ) : (
                <div className="space-y-4">
                  {archivedRequests.map(req => (
                    <Card key={req.id} className="p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold">Request #{req.id}</h4>
                          <p className="text-sm text-gray-600">{format(new Date(req.createdAt), "MMM d, yyyy")}</p>
                        </div>
                        <Badge variant="outline">Archived</Badge>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </Card>
      </main>
    </div>
  );
}
