import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CreditCard, Search, Download, AlertCircle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

export default function FinePaymentPage() {
  const [currentUser, setCurrentUser] = useState(null);
  const [searchType, setSearchType] = useState("challan");
  const [searchValue, setSearchValue] = useState("");
  const [challanDetails, setChallanDetails] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const queryClient = useQueryClient();

  React.useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const user = await base44.auth.me();
      setCurrentUser(user);
    } catch (error) {
      base44.auth.redirectToLogin(window.location.pathname);
    }
  };

  const { data: userPayments = [] } = useQuery({
    queryKey: ['userPayments', currentUser?.id],
    queryFn: () => base44.entities.FinePayment.filter({ user_id: currentUser.id }, '-created_date'),
    enabled: !!currentUser,
    initialData: []
  });

  const searchChallanMutation = useMutation({
    mutationFn: async ({ type, value }) => {
      // Simulate API call to eChallan/Parivahan
      // In production, integrate with official APIs
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Simulate a traffic challan lookup for ${type}: ${value}. Generate realistic challan details including offense type, date, location, and fine amount (between ₹500-₹5000). Return as JSON.`,
        response_json_schema: {
          type: "object",
          properties: {
            challan_number: { type: "string" },
            vehicle_number: { type: "string" },
            offense_type: { type: "string" },
            offense_date: { type: "string" },
            offense_location: { type: "string" },
            fine_amount: { type: "number" },
            state: { type: "string" }
          }
        }
      });
      return result;
    },
    onSuccess: (data) => {
      setChallanDetails(data);
      toast.success("Challan details fetched!");
    },
    onError: () => {
      toast.error("Challan not found. Please check the details.");
    }
  });

  const makePaymentMutation = useMutation({
    mutationFn: async (paymentData) => {
      // Create payment record
      const payment = await base44.entities.FinePayment.create({
        ...paymentData,
        user_id: currentUser.id,
        payment_status: "completed",
        payment_date: new Date().toISOString(),
        transaction_id: `TXN${Date.now()}`,
        payment_method: "card"
      });

      // Send confirmation email
      await base44.integrations.Core.SendEmail({
        to: currentUser.email,
        subject: "Fine Payment Successful - DoJ",
        body: `Dear ${currentUser.full_name},\n\nYour fine payment has been processed successfully.\n\nChallan: ${paymentData.challan_number}\nVehicle: ${paymentData.vehicle_number}\nAmount: ₹${paymentData.fine_amount}\nTransaction ID: TXN${Date.now()}\n\nThank you,\nDepartment of Justice`
      });

      return payment;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userPayments'] });
      setChallanDetails(null);
      setSearchValue("");
      toast.success("Payment successful! Receipt sent to your email.");
    }
  });

  const handleSearch = () => {
    if (!searchValue.trim()) {
      toast.error("Please enter a valid challan/vehicle number");
      return;
    }
    searchChallanMutation.mutate({ type: searchType, value: searchValue });
  };

  const handlePayment = () => {
    if (!challanDetails) return;
    
    // In production, integrate with Razorpay/PayGov
    makePaymentMutation.mutate({
      challan_number: challanDetails.challan_number,
      vehicle_number: challanDetails.vehicle_number,
      offense_type: challanDetails.offense_type,
      offense_date: challanDetails.offense_date,
      offense_location: challanDetails.offense_location,
      fine_amount: challanDetails.fine_amount,
      state: challanDetails.state || "Maharashtra"
    });
  };

  if (!currentUser) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-blue-100 px-4 py-2 rounded-full mb-4">
              <CreditCard className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-medium text-blue-900">Traffic Challan Payment</span>
            </div>
            <h1 className="text-4xl font-bold text-slate-900 mb-4">Pay Your Traffic Fine</h1>
            <p className="text-lg text-slate-600">Quickly and securely pay traffic challans online</p>
          </div>

          {/* Search Challan */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Search Challan</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <Label>Search By</Label>
                    <Select value={searchType} onValueChange={setSearchType}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="challan">Challan Number</SelectItem>
                        <SelectItem value="vehicle">Vehicle Number</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="md:col-span-2">
                    <Label>Enter {searchType === "challan" ? "Challan Number" : "Vehicle Number"}</Label>
                    <div className="flex gap-2">
                      <Input
                        value={searchValue}
                        onChange={(e) => setSearchValue(e.target.value)}
                        placeholder={searchType === "challan" ? "e.g., CH123456789" : "e.g., MH01AB1234"}
                        className="flex-1"
                      />
                      <Button onClick={handleSearch} disabled={searchChallanMutation.isPending}>
                        <Search className="w-4 h-4 mr-2" />
                        {searchChallanMutation.isPending ? "Searching..." : "Search"}
                      </Button>
                    </div>
                  </div>
                </div>

                <Alert>
                  <AlertCircle className="w-4 h-4" />
                  <AlertDescription>
                    Enter your challan number or vehicle registration number to fetch pending fine details
                  </AlertDescription>
                </Alert>
              </div>
            </CardContent>
          </Card>

          {/* Challan Details & Payment */}
          {challanDetails && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  Challan Details Found
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="p-4 bg-slate-50 rounded-lg">
                      <p className="text-sm text-slate-600 mb-1">Challan Number</p>
                      <p className="font-bold text-lg">{challanDetails.challan_number}</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-lg">
                      <p className="text-sm text-slate-600 mb-1">Vehicle Number</p>
                      <p className="font-bold text-lg">{challanDetails.vehicle_number}</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-lg">
                      <p className="text-sm text-slate-600 mb-1">Offense Type</p>
                      <p className="font-medium">{challanDetails.offense_type}</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-lg">
                      <p className="text-sm text-slate-600 mb-1">Location</p>
                      <p className="font-medium">{challanDetails.offense_location}</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-lg">
                      <p className="text-sm text-slate-600 mb-1">Date</p>
                      <p className="font-medium">{challanDetails.offense_date}</p>
                    </div>
                    <div className="p-4 bg-amber-50 rounded-lg">
                      <p className="text-sm text-amber-700 mb-1">Fine Amount</p>
                      <p className="font-bold text-3xl text-amber-900">₹{challanDetails.fine_amount}</p>
                    </div>
                  </div>

                  <Button
                    onClick={handlePayment}
                    disabled={makePaymentMutation.isPending}
                    className="w-full bg-green-600 hover:bg-green-700 text-lg py-6"
                  >
                    <CreditCard className="w-5 h-5 mr-2" />
                    {makePaymentMutation.isPending ? "Processing Payment..." : `Pay ₹${challanDetails.fine_amount} Now`}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Payment History */}
          <Card>
            <CardHeader>
              <CardTitle>Payment History</CardTitle>
            </CardHeader>
            <CardContent>
              {userPayments.length > 0 ? (
                <div className="space-y-4">
                  {userPayments.map(payment => (
                    <div key={payment.id} className="p-4 border rounded-lg flex justify-between items-center">
                      <div>
                        <p className="font-bold">{payment.vehicle_number}</p>
                        <p className="text-sm text-slate-600">{payment.challan_number}</p>
                        <p className="text-xs text-slate-500 mt-1">
                          {format(new Date(payment.created_date), "PPP")}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-green-600">₹{payment.fine_amount}</p>
                        <Badge className="bg-green-100 text-green-800 mt-1">Paid</Badge>
                        {payment.transaction_id && (
                          <p className="text-xs text-slate-500 mt-1">TXN: {payment.transaction_id}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <CreditCard className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                  <p className="text-slate-600">No payment history yet</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}