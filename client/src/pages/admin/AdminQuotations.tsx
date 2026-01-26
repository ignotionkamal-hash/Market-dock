import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Loader2, LogOut, ArrowLeft } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { format } from "date-fns";

export default function AdminQuotations() {
  const [, navigate] = useLocation();
  const { logout } = useAuth();
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [isResponseOpen, setIsResponseOpen] = useState(false);
  const [responseData, setResponseData] = useState<Record<number, { unitPrice: string }>>({});
  const [deliveryCharge, setDeliveryCharge] = useState("0");
  const [tax, setTax] = useState("0");
  const [discount, setDiscount] = useState("0");
  const [adminNotes, setAdminNotes] = useState("");

  const { data: pendingRequests = [], isLoading: pendingLoading, refetch: refetchPending } = trpc.quoteRequests.listPending.useQuery();
  const { data: sentQuotes = [], isLoading: quotesLoading } = trpc.quotes.listByAdmin.useQuery();

  const { mutate: createQuote, isPending: isCreating } = trpc.quotes.create.useMutation({
    onSuccess: () => {
      toast.success("Quote sent successfully!");
      resetResponseForm();
      setIsResponseOpen(false);
      refetchPending();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const resetResponseForm = () => {
    setSelectedRequest(null);
    setResponseData({});
    setDeliveryCharge("0");
    setTax("0");
    setDiscount("0");
    setAdminNotes("");
  };

  const handleRespond = (request: any) => {
    setSelectedRequest(request);
    const initialData: Record<number, { unitPrice: string }> = {};
    request.items.forEach((item: any) => {
      initialData[item.productId] = { unitPrice: "" };
    });
    setResponseData(initialData);
    setIsResponseOpen(true);
  };

  const handleSubmitQuote = () => {
    if (!selectedRequest) return;

    const items = selectedRequest.items.map((item: any) => ({
      productId: item.productId,
      quantity: item.quantity,
      unitPrice: responseData[item.productId]?.unitPrice || "0",
    }));

    // Validate all prices are filled
    if (items.some((item: any) => !item.unitPrice || parseFloat(item.unitPrice) < 0)) {
      toast.error("Please enter valid prices for all items");
      return;
    }

    createQuote({
      quoteRequestId: selectedRequest.id,
      items,
      deliveryCharge,
      tax,
      discount,
      adminNotes,
    });
  };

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
            <p className="text-sm text-gray-600">Quotation Management</p>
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
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="pending" className="w-full">
          <TabsList className="w-full justify-start border-b rounded-none bg-transparent p-0">
            <TabsTrigger value="pending" className="rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600">
              Pending Requests
              {pendingRequests.length > 0 && (
                <Badge className="ml-2 bg-yellow-100 text-yellow-800">{pendingRequests.length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="sent" className="rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600">
              Sent Quotes
              {sentQuotes.length > 0 && (
                <Badge className="ml-2 bg-green-100 text-green-800">{sentQuotes.length}</Badge>
              )}
            </TabsTrigger>
          </TabsList>

          {/* Pending Requests Tab */}
          <TabsContent value="pending" className="py-8">
            {pendingLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
              </div>
            ) : pendingRequests.length === 0 ? (
              <Card className="p-8 text-center">
                <p className="text-gray-600">No pending requests at the moment.</p>
              </Card>
            ) : (
              <div className="space-y-4">
                {pendingRequests.map((request: any) => (
                  <Card key={request.id} className="p-6 border-l-4 border-l-yellow-500">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-semibold text-lg">Request #{request.id}</h3>
                        <p className="text-sm text-gray-600">{format(new Date(request.createdAt), "MMM d, yyyy")}</p>
                      </div>
                      <Badge variant="outline" className="bg-yellow-50">Pending</Badge>
                    </div>

                    <div className="mb-4">
                      <p className="font-medium text-sm mb-2">Items Requested:</p>
                      <div className="space-y-1">
                        {request.items.map((item: any) => (
                          <p key={item.id} className="text-sm text-gray-600">
                            • {item.product?.name} - Quantity: {item.quantity} ({item.product?.unit})
                          </p>
                        ))}
                      </div>
                    </div>

                    <Button
                      onClick={() => handleRespond(request)}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      Create Quote
                    </Button>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Sent Quotes Tab */}
          <TabsContent value="sent" className="py-8">
            {quotesLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
              </div>
            ) : sentQuotes.length === 0 ? (
              <Card className="p-8 text-center">
                <p className="text-gray-600">No quotes sent yet.</p>
              </Card>
            ) : (
              <div className="space-y-4">
                {sentQuotes.map(quote => (
                  <Card key={quote.id} className="p-6 border-l-4 border-l-green-500">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-lg">{quote.quoteNumber}</h3>
                        <p className="text-sm text-gray-600">{format(new Date(quote.createdAt), "MMM d, yyyy")}</p>
                      </div>
                      <Badge className="bg-green-100 text-green-800">Sent</Badge>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">Total: <span className="font-semibold text-lg text-blue-600">${quote.total}</span></p>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>

      {/* Quote Response Dialog */}
      <Dialog open={isResponseOpen} onOpenChange={setIsResponseOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Quote for Request #{selectedRequest?.id}</DialogTitle>
          </DialogHeader>

          {selectedRequest && (
            <div className="space-y-6">
              {/* Items Pricing */}
              <div>
                <h4 className="font-semibold mb-4">Item Pricing</h4>
                <div className="space-y-4">
                         {selectedRequest.items.map((item: any) => (
                    <div key={item.id} className="border p-4 rounded-lg">
                      <p className="font-medium mb-3">{item.product?.name}</p>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <Label className="text-sm">Quantity</Label>
                          <Input value={item.quantity} disabled className="mt-1" />
                        </div>
                        <div>
                          <Label className="text-sm">Unit ({item.product?.unit})</Label>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            value={responseData[item.productId]?.unitPrice || ""}
                            onChange={(e) => setResponseData(prev => ({
                              ...prev,
                              [item.productId]: { unitPrice: e.target.value }
                            }))}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-sm">Subtotal</Label>
                          <Input
                            value={
                              responseData[item.productId]?.unitPrice
                                ? (parseFloat(responseData[item.productId].unitPrice) * item.quantity).toFixed(2)
                                : "0.00"
                            }
                            disabled
                            className="mt-1"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Charges and Adjustments */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="delivery">Delivery Charge</Label>
                  <Input
                    id="delivery"
                    type="number"
                    step="0.01"
                    value={deliveryCharge}
                    onChange={(e) => setDeliveryCharge(e.target.value)}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="tax">Tax</Label>
                  <Input
                    id="tax"
                    type="number"
                    step="0.01"
                    value={tax}
                    onChange={(e) => setTax(e.target.value)}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="discount">Discount</Label>
                  <Input
                    id="discount"
                    type="number"
                    step="0.01"
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value)}
                    className="mt-2"
                  />
                </div>
              </div>

              {/* Admin Notes */}
              <div>
                <Label htmlFor="notes">Admin Notes</Label>
                <Textarea
                  id="notes"
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Add any notes or terms for this quote..."
                  className="mt-2"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-4">
                <Button
                  onClick={handleSubmitQuote}
                  disabled={isCreating}
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                >
                  {isCreating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    "Send Quote"
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsResponseOpen(false);
                    resetResponseForm();
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
