import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CreditCard, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";

export default function FinePaymentMonitor({ payments, searchQuery }) {
  const filteredPayments = payments.filter(payment => {
    if (!searchQuery) return true;
    return payment.vehicle_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
           payment.challan_number?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const getStatusColor = (status) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800",
      processing: "bg-blue-100 text-blue-800",
      completed: "bg-green-100 text-green-800",
      failed: "bg-red-100 text-red-800"
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const totalAmount = filteredPayments
    .filter(p => p.payment_status === 'completed')
    .reduce((sum, p) => sum + (p.fine_amount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Summary Card */}
      <Card>
        <CardContent className="p-6">
          <div className="grid md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-slate-600 mb-1">Total Payments</p>
              <p className="text-2xl font-bold">{filteredPayments.length}</p>
            </div>
            <div>
              <p className="text-sm text-slate-600 mb-1">Completed</p>
              <p className="text-2xl font-bold text-green-600">
                {filteredPayments.filter(p => p.payment_status === 'completed').length}
              </p>
            </div>
            <div>
              <p className="text-sm text-slate-600 mb-1">Pending</p>
              <p className="text-2xl font-bold text-amber-600">
                {filteredPayments.filter(p => p.payment_status === 'pending').length}
              </p>
            </div>
            <div>
              <p className="text-sm text-slate-600 mb-1">Total Amount</p>
              <p className="text-2xl font-bold text-blue-600">₹{totalAmount.toLocaleString()}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payments List */}
      <div className="grid gap-4">
        {filteredPayments.map(payment => (
          <Card key={payment.id}>
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <CreditCard className="w-5 h-5 text-blue-600" />
                    <div>
                      <h3 className="font-bold">{payment.vehicle_number}</h3>
                      <p className="text-sm text-slate-600">Challan: {payment.challan_number}</p>
                    </div>
                    <Badge className={getStatusColor(payment.payment_status)}>
                      {payment.payment_status}
                    </Badge>
                  </div>

                  <div className="grid md:grid-cols-3 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-slate-600">Offense</p>
                      <p className="font-medium">{payment.offense_type || "N/A"}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-600">Location</p>
                      <p className="font-medium">{payment.offense_location || "N/A"}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-600">Date</p>
                      <p className="font-medium">
                        {payment.offense_date ? format(new Date(payment.offense_date), "PPP") : "N/A"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                    <div>
                      <p className="text-sm text-slate-600">Fine Amount</p>
                      <p className="text-2xl font-bold text-blue-600">₹{payment.fine_amount}</p>
                    </div>
                    {payment.payment_method && (
                      <div className="text-right">
                        <p className="text-sm text-slate-600">Payment Method</p>
                        <p className="font-medium capitalize">{payment.payment_method.replace(/_/g, ' ')}</p>
                      </div>
                    )}
                  </div>

                  {payment.transaction_id && (
                    <div className="mt-3">
                      <p className="text-xs text-slate-500">
                        Transaction ID: {payment.transaction_id}
                      </p>
                    </div>
                  )}
                </div>

                {payment.receipt_url && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.open(payment.receipt_url, '_blank')}
                    className="ml-4"
                  >
                    <Download className="w-4 h-4 mr-1" />
                    Receipt
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}

        {filteredPayments.length === 0 && (
          <Card>
            <CardContent className="p-12 text-center">
              <CreditCard className="w-16 h-16 mx-auto mb-4 text-slate-300" />
              <p className="text-slate-600">No fine payments found</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}