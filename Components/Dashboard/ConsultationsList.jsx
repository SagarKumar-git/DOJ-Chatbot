import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Video, Calendar, Clock, ExternalLink } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

export default function ConsultationsList({ consultations, isLoading }) {
  const [isBookDialogOpen, setIsBookDialogOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [newConsultation, setNewConsultation] = useState({
    consultation_type: "legal_aid",
    preferred_language: "english",
    case_details: "",
    requested_date: "",
    requested_time: ""
  });

  const queryClient = useQueryClient();

  React.useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const user = await base44.auth.me();
    setCurrentUser(user);
  };

  const bookConsultationMutation = useMutation({
    mutationFn: (data) => base44.entities.VideoConsultation.create(data),
    onSuccess: async (consultation) => {
      queryClient.invalidateQueries({ queryKey: ['consultations'] });
      
      // Send confirmation email
      await base44.integrations.Core.SendEmail({
        to: consultation.user_email,
        subject: "Video Consultation Request Received - DoJ",
        body: `Dear ${consultation.user_name},

Your request for a video consultation has been received and is under review.

Consultation Type: ${consultation.consultation_type.replace(/_/g, ' ')}
Preferred Date: ${consultation.requested_date}
Preferred Time: ${consultation.requested_time}
Language: ${consultation.preferred_language}

Our team will contact you within 24-48 hours to confirm the schedule.

Thank you,
Department of Justice`
      });

      setIsBookDialogOpen(false);
      toast.success("Consultation request submitted! Check your email for confirmation.");
      
      setNewConsultation({
        consultation_type: "legal_aid",
        preferred_language: "english",
        case_details: "",
        requested_date: "",
        requested_time: ""
      });
    }
  });

  const handleBookConsultation = () => {
    if (!currentUser || !newConsultation.case_details || !newConsultation.requested_date) {
      toast.error("Please fill in all required fields");
      return;
    }

    bookConsultationMutation.mutate({
      user_id: currentUser.id,
      user_name: currentUser.full_name,
      user_email: currentUser.email,
      ...newConsultation
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800",
      scheduled: "bg-blue-100 text-blue-800",
      completed: "bg-green-100 text-green-800",
      cancelled: "bg-red-100 text-red-800"
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2].map((i) => (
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
        <h2 className="text-2xl font-bold text-slate-900">Video Consultations</h2>
        <Dialog open={isBookDialogOpen} onOpenChange={setIsBookDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-green-600 hover:bg-green-700">
              <Plus className="w-4 h-4 mr-2" />
              Book Consultation
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Book Video Consultation</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="type">Consultation Type *</Label>
                  <Select 
                    value={newConsultation.consultation_type} 
                    onValueChange={(val) => setNewConsultation({ ...newConsultation, consultation_type: val })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="legal_aid">Legal Aid</SelectItem>
                      <SelectItem value="case_guidance">Case Guidance</SelectItem>
                      <SelectItem value="document_review">Document Review</SelectItem>
                      <SelectItem value="general_inquiry">General Inquiry</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="language">Preferred Language</Label>
                  <Select 
                    value={newConsultation.preferred_language} 
                    onValueChange={(val) => setNewConsultation({ ...newConsultation, preferred_language: val })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="english">English</SelectItem>
                      <SelectItem value="hindi">हिंदी</SelectItem>
                      <SelectItem value="tamil">தமிழ்</SelectItem>
                      <SelectItem value="telugu">తెలుగు</SelectItem>
                      <SelectItem value="bengali">বাংলা</SelectItem>
                      <SelectItem value="marathi">मराठी</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="details">Case/Query Details *</Label>
                <Textarea
                  id="details"
                  value={newConsultation.case_details}
                  onChange={(e) => setNewConsultation({ ...newConsultation, case_details: e.target.value })}
                  placeholder="Please provide details about your case or query..."
                  rows={4}
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="date">Preferred Date *</Label>
                  <Input
                    id="date"
                    type="date"
                    value={newConsultation.requested_date}
                    onChange={(e) => setNewConsultation({ ...newConsultation, requested_date: e.target.value })}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div>
                  <Label htmlFor="time">Preferred Time</Label>
                  <Input
                    id="time"
                    type="time"
                    value={newConsultation.requested_time}
                    onChange={(e) => setNewConsultation({ ...newConsultation, requested_time: e.target.value })}
                  />
                </div>
              </div>

              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-900">
                  <strong>Note:</strong> This is a request. Our team will review and confirm the schedule within 24-48 hours. You'll receive an email with the meeting link once confirmed.
                </p>
              </div>

              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => setIsBookDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleBookConsultation} disabled={bookConsultationMutation.isPending}>
                  {bookConsultationMutation.isPending ? "Submitting..." : "Submit Request"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {consultations.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Video className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-600 mb-4">No consultations booked yet</p>
            <Button onClick={() => setIsBookDialogOpen(true)} variant="outline">
              <Plus className="w-4 h-4 mr-2" />
              Book Your First Consultation
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {consultations.map((consultation) => (
            <Card key={consultation.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-lg font-bold text-slate-900">
                        {consultation.consultation_type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </h3>
                      <Badge className={getStatusColor(consultation.status)}>
                        {consultation.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-600">Language: {consultation.preferred_language}</p>
                  </div>
                  <Video className="w-8 h-8 text-green-600" />
                </div>

                <div className="p-3 bg-slate-50 rounded-lg mb-4">
                  <p className="text-sm text-slate-700">{consultation.case_details}</p>
                </div>

                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <span>
                      Requested: {format(new Date(consultation.requested_date), "PPP")}
                    </span>
                  </div>
                  {consultation.requested_time && (
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="w-4 h-4 text-slate-400" />
                      <span>{consultation.requested_time}</span>
                    </div>
                  )}
                </div>

                {consultation.status === "scheduled" && consultation.meeting_link && (
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg mb-4">
                    <p className="text-sm font-medium text-green-900 mb-2">Consultation Scheduled!</p>
                    <p className="text-sm text-green-800 mb-3">
                      {consultation.scheduled_date_time && 
                        `Date & Time: ${format(new Date(consultation.scheduled_date_time), "PPP 'at' p")}`
                      }
                    </p>
                    {consultation.assigned_officer && (
                      <p className="text-sm text-green-800 mb-3">Officer: {consultation.assigned_officer}</p>
                    )}
                    <Button
                      className="bg-green-600 hover:bg-green-700 w-full"
                      onClick={() => window.open(consultation.meeting_link, '_blank')}
                    >
                      Join Meeting
                      <ExternalLink className="w-4 h-4 ml-2" />
                    </Button>
                    {consultation.meeting_password && (
                      <p className="text-xs text-green-700 mt-2">Password: {consultation.meeting_password}</p>
                    )}
                  </div>
                )}

                {consultation.notes && (
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <p className="text-xs text-blue-600 font-medium mb-1">Notes</p>
                    <p className="text-sm text-blue-900">{consultation.notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}