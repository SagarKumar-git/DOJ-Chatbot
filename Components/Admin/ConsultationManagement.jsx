import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Video, Calendar, Check, X } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

export default function ConsultationManagement({ consultations, adminId }) {
  const [selectedConsultation, setSelectedConsultation] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [meetingLink, setMeetingLink] = useState("");
  const [scheduledDateTime, setScheduledDateTime] = useState("");
  const [assignedOfficer, setAssignedOfficer] = useState("");
  const [notes, setNotes] = useState("");
  const queryClient = useQueryClient();

  const updateConsultationMutation = useMutation({
    mutationFn: (data) => base44.entities.VideoConsultation.update(selectedConsultation.id, data),
    onSuccess: async () => {
      // Send email notification
      await base44.integrations.Core.SendEmail({
        to: selectedConsultation.user_email,
        subject: "Video Consultation Scheduled - DoJ",
        body: `Dear ${selectedConsultation.user_name},\n\nYour video consultation has been scheduled!\n\nDate & Time: ${scheduledDateTime}\nOfficer: ${assignedOfficer}\nMeeting Link: ${meetingLink}\n\nPlease join at the scheduled time.\n\nBest regards,\nDepartment of Justice`
      });

      queryClient.invalidateQueries({ queryKey: ['adminConsultations'] });
      setIsModalOpen(false);
      toast.success("Consultation scheduled successfully!");
    }
  });

  const handleApprove = (consultation) => {
    setSelectedConsultation(consultation);
    setIsModalOpen(true);
    
    // Generate Jitsi meeting link
    const meetingId = `doj-consult-${consultation.id.slice(0, 8)}-${Date.now()}`;
    setMeetingLink(`https://meet.jit.si/${meetingId}`);
  };

  const handleSchedule = () => {
    if (!scheduledDateTime || !assignedOfficer) {
      toast.error("Please fill all required fields");
      return;
    }

    updateConsultationMutation.mutate({
      status: "scheduled",
      scheduled_date_time: new Date(scheduledDateTime).toISOString(),
      meeting_link: meetingLink,
      assigned_officer: assignedOfficer,
      notes: notes
    });
  };

  const handleReject = async (consultation) => {
    try {
      await base44.entities.VideoConsultation.update(consultation.id, {
        status: "cancelled",
        notes: "Rejected by admin"
      });

      await base44.integrations.Core.SendEmail({
        to: consultation.user_email,
        subject: "Consultation Request Update - DoJ",
        body: `Dear ${consultation.user_name},\n\nWe regret to inform you that your consultation request could not be scheduled at this time. Please try booking again or contact our helpline for assistance.\n\nRegards,\nDepartment of Justice`
      });

      queryClient.invalidateQueries({ queryKey: ['adminConsultations'] });
      toast.success("Consultation cancelled");
    } catch (error) {
      toast.error("Error updating consultation");
    }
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

  return (
    <>
      <div className="grid gap-4">
        {consultations.map(consultation => (
          <Card key={consultation.id}>
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <Video className="w-5 h-5 text-blue-600" />
                    <div>
                      <h3 className="font-bold">{consultation.user_name}</h3>
                      <p className="text-sm text-slate-600">{consultation.user_email}</p>
                    </div>
                    <Badge className={getStatusColor(consultation.status)}>
                      {consultation.status}
                    </Badge>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-slate-600">Type</p>
                      <p className="font-medium capitalize">
                        {consultation.consultation_type.replace(/_/g, ' ')}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-600">Preferred Date</p>
                      <p className="font-medium">
                        {format(new Date(consultation.requested_date), "PPP")}
                      </p>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-lg mb-4">
                    <p className="text-sm font-medium text-slate-700 mb-1">Case Details:</p>
                    <p className="text-sm text-slate-600">{consultation.case_details}</p>
                  </div>

                  {consultation.status === "scheduled" && (
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-sm font-medium text-green-900 mb-2">Scheduled Information</p>
                      <div className="space-y-1 text-sm">
                        <p><strong>Date & Time:</strong> {format(new Date(consultation.scheduled_date_time), "PPP 'at' p")}</p>
                        <p><strong>Officer:</strong> {consultation.assigned_officer}</p>
                        <p><strong>Meeting Link:</strong> <a href={consultation.meeting_link} target="_blank" className="text-blue-600 hover:underline">{consultation.meeting_link}</a></p>
                      </div>
                    </div>
                  )}
                </div>

                {consultation.status === "pending" && (
                  <div className="flex gap-2 ml-4">
                    <Button
                      onClick={() => handleApprove(consultation)}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <Check className="w-4 h-4 mr-1" />
                      Approve
                    </Button>
                    <Button
                      onClick={() => handleReject(consultation)}
                      variant="outline"
                      className="text-red-600 border-red-600 hover:bg-red-50"
                    >
                      <X className="w-4 h-4 mr-1" />
                      Reject
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Schedule Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Schedule Consultation</DialogTitle>
          </DialogHeader>

          {selectedConsultation && (
            <div className="space-y-4 mt-4">
              <div>
                <Label htmlFor="officer">Assigned Officer *</Label>
                <Input
                  id="officer"
                  value={assignedOfficer}
                  onChange={(e) => setAssignedOfficer(e.target.value)}
                  placeholder="Officer name"
                />
              </div>

              <div>
                <Label htmlFor="datetime">Schedule Date & Time *</Label>
                <Input
                  id="datetime"
                  type="datetime-local"
                  value={scheduledDateTime}
                  onChange={(e) => setScheduledDateTime(e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="link">Meeting Link</Label>
                <Input
                  id="link"
                  value={meetingLink}
                  onChange={(e) => setMeetingLink(e.target.value)}
                  placeholder="Video meeting URL"
                />
                <p className="text-xs text-slate-500 mt-1">Auto-generated Jitsi link (can be customized)</p>
              </div>

              <div>
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any additional notes..."
                  rows={3}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button variant="outline" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleSchedule}
                  disabled={updateConsultationMutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {updateConsultationMutation.isPending ? "Scheduling..." : "Schedule Consultation"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}