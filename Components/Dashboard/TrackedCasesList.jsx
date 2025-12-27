import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, ExternalLink, Bell, BellOff, Trash2, Calendar } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

export default function TrackedCasesList({ cases, isLoading, userId }) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newCase, setNewCase] = useState({
    cnr_number: "",
    case_number: "",
    case_title: "",
    court_name: "",
    state: "",
    district: "",
    case_type: "civil",
    filing_date: "",
    notify_on_update: true
  });

  const queryClient = useQueryClient();

  const addCaseMutation = useMutation({
    mutationFn: (caseData) => base44.entities.TrackedCase.create({ ...caseData, user_id: userId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trackedCases'] });
      setIsAddDialogOpen(false);
      setNewCase({
        cnr_number: "",
        case_number: "",
        case_title: "",
        court_name: "",
        state: "",
        district: "",
        case_type: "civil",
        filing_date: "",
        notify_on_update: true
      });
      toast.success("Case added to tracking!");
    }
  });

  const deleteCaseMutation = useMutation({
    mutationFn: (caseId) => base44.entities.TrackedCase.delete(caseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trackedCases'] });
      toast.success("Case removed from tracking");
    }
  });

  const toggleNotificationMutation = useMutation({
    mutationFn: ({ id, notify }) => base44.entities.TrackedCase.update(id, { notify_on_update: notify }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trackedCases'] });
    }
  });

  const handleAddCase = () => {
    if (!newCase.cnr_number || !newCase.case_title) {
      toast.error("Please fill in required fields");
      return;
    }
    addCaseMutation.mutate(newCase);
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <Skeleton className="h-6 w-full mb-2" />
              <Skeleton className="h-4 w-2/3" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-900">Tracked Cases</h2>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Add Case
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add Case to Track</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="cnr">CNR Number *</Label>
                  <Input
                    id="cnr"
                    value={newCase.cnr_number}
                    onChange={(e) => setNewCase({ ...newCase, cnr_number: e.target.value })}
                    placeholder="16-digit CNR"
                  />
                </div>
                <div>
                  <Label htmlFor="case_number">Case Number</Label>
                  <Input
                    id="case_number"
                    value={newCase.case_number}
                    onChange={(e) => setNewCase({ ...newCase, case_number: e.target.value })}
                    placeholder="e.g., CS 123/2024"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="case_title">Case Title *</Label>
                <Input
                  id="case_title"
                  value={newCase.case_title}
                  onChange={(e) => setNewCase({ ...newCase, case_title: e.target.value })}
                  placeholder="Brief title of the case"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="court">Court Name</Label>
                  <Input
                    id="court"
                    value={newCase.court_name}
                    onChange={(e) => setNewCase({ ...newCase, court_name: e.target.value })}
                    placeholder="e.g., District Court"
                  />
                </div>
                <div>
                  <Label htmlFor="case_type">Case Type</Label>
                  <Select value={newCase.case_type} onValueChange={(val) => setNewCase({ ...newCase, case_type: val })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="civil">Civil</SelectItem>
                      <SelectItem value="criminal">Criminal</SelectItem>
                      <SelectItem value="family">Family</SelectItem>
                      <SelectItem value="writ">Writ</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="state">State</Label>
                  <Input
                    id="state"
                    value={newCase.state}
                    onChange={(e) => setNewCase({ ...newCase, state: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="district">District</Label>
                  <Input
                    id="district"
                    value={newCase.district}
                    onChange={(e) => setNewCase({ ...newCase, district: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="filing_date">Filing Date</Label>
                  <Input
                    id="filing_date"
                    type="date"
                    value={newCase.filing_date}
                    onChange={(e) => setNewCase({ ...newCase, filing_date: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 p-3 bg-amber-50 rounded-lg">
                <input
                  type="checkbox"
                  id="notify"
                  checked={newCase.notify_on_update}
                  onChange={(e) => setNewCase({ ...newCase, notify_on_update: e.target.checked })}
                  className="w-4 h-4"
                />
                <Label htmlFor="notify" className="cursor-pointer text-sm">
                  Send me notifications when case status changes
                </Label>
              </div>

              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAddCase} disabled={addCaseMutation.isPending}>
                  {addCaseMutation.isPending ? "Adding..." : "Add Case"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {cases.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-slate-600 mb-4">No cases tracked yet</p>
            <Button onClick={() => setIsAddDialogOpen(true)} variant="outline">
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Case
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {cases.map((caseItem) => (
            <Card key={caseItem.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-slate-900 mb-1">{caseItem.case_title}</h3>
                    <p className="text-sm text-slate-600">CNR: {caseItem.cnr_number}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => toggleNotificationMutation.mutate({ 
                        id: caseItem.id, 
                        notify: !caseItem.notify_on_update 
                      })}
                    >
                      {caseItem.notify_on_update ? 
                        <Bell className="w-4 h-4 text-amber-600" /> : 
                        <BellOff className="w-4 h-4 text-slate-400" />
                      }
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteCaseMutation.mutate(caseItem.id)}
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </Button>
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-slate-500">Case Number</p>
                    <p className="font-medium text-sm">{caseItem.case_number || "-"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Court</p>
                    <p className="font-medium text-sm">{caseItem.court_name || "-"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Type</p>
                    <Badge variant="outline" className="capitalize">{caseItem.case_type}</Badge>
                  </div>
                </div>

                {caseItem.next_hearing_date && (
                  <div className="flex items-center gap-2 text-sm text-blue-600 mb-3">
                    <Calendar className="w-4 h-4" />
                    <span>Next Hearing: {format(new Date(caseItem.next_hearing_date), "PPP")}</span>
                  </div>
                )}

                {caseItem.current_status && (
                  <div className="p-3 bg-slate-50 rounded-lg mb-3">
                    <p className="text-xs text-slate-500 mb-1">Current Status</p>
                    <p className="text-sm">{caseItem.current_status}</p>
                  </div>
                )}

                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => window.open(`https://ecourts.gov.in/ecourts_home/`, '_blank')}
                >
                  View on eCourts
                  <ExternalLink className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}