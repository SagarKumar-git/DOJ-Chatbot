import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Video, Upload, Calendar, Phone, Mail, FileText, CheckCircle2, AlertCircle, Clock } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

export default function VideoConsultationWorkflow({ open, onClose, user }) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    user_name: user?.full_name || "",
    user_email: user?.email || "",
    user_phone: "",
    consultation_type: "legal_aid",
    preferred_language: "english",
    case_details: "",
    requested_date: "",
    requested_time: "",
    document_urls: []
  });
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const queryClient = useQueryClient();

  const bookConsultationMutation = useMutation({
    mutationFn: async (data) => {
      // Create consultation record
      const consultation = await base44.entities.VideoConsultation.create({
        ...data,
        user_id: user?.id,
        status: "pending"
      });

      // Send confirmation email
      await base44.integrations.Core.SendEmail({
        to: data.user_email,
        subject: "Video Consultation Request Received - DoJ",
        body: `Dear ${data.user_name},\n\nThank you for booking a video consultation with the Department of Justice.\n\nConsultation Type: ${data.consultation_type.replace(/_/g, ' ')}\nPreferred Date: ${format(new Date(data.requested_date), "PPP")}\nTime: ${data.requested_time}\nLanguage: ${data.preferred_language}\n\nYour request has been submitted and is pending admin approval. You will receive an email with the meeting link and schedule once an officer is assigned.\n\nRequest ID: ${consultation.id.slice(0, 8).toUpperCase()}\n\nYou can track the status in your dashboard.\n\nBest regards,\nDepartment of Justice\nTele-Law Services`
      });

      // Notify admin (simulate WebSocket notification)
      await base44.entities.AdminMessage.create({
        user_id: user.id,
        admin_id: "system",
        message_type: "consultation_response",
        message_content: `New consultation request from ${data.user_name} - ${data.consultation_type}`,
        related_consultation_id: consultation.id,
        priority: "high"
      });

      return consultation;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['consultations'] });
      queryClient.invalidateQueries({ queryKey: ['userConsultations'] });
      setStep(4); // Success step
      toast.success("Consultation booked successfully!");
    },
    onError: (error) => {
      toast.error("Failed to book consultation. Please try again.");
      console.error(error);
    }
  });

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setIsUploading(true);
    try {
      const uploadPromises = files.map(async (file) => {
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        return { name: file.name, url: file_url };
      });

      const uploaded = await Promise.all(uploadPromises);
      setUploadedFiles([...uploadedFiles, ...uploaded]);
      setFormData({
        ...formData,
        document_urls: [...formData.document_urls, ...uploaded.map(f => f.url)]
      });
      toast.success(`${uploaded.length} file(s) uploaded successfully`);
    } catch (error) {
      toast.error("File upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  const handleNext = () => {
    if (step === 1) {
      if (!formData.user_name || !formData.user_email || !formData.user_phone) {
        toast.error("Please fill all required fields");
        return;
      }
    } else if (step === 2) {
      if (!formData.case_details || !formData.requested_date || !formData.requested_time) {
        toast.error("Please provide case details and preferred schedule");
        return;
      }
    }
    setStep(step + 1);
  };

  const handleSubmit = () => {
    bookConsultationMutation.mutate(formData);
  };

  const handleClose = () => {
    setStep(1);
    setFormData({
      user_name: user?.full_name || "",
      user_email: user?.email || "",
      user_phone: "",
      consultation_type: "legal_aid",
      preferred_language: "english",
      case_details: "",
      requested_date: "",
      requested_time: "",
      document_urls: []
    });
    setUploadedFiles([]);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Video className="w-5 h-5 text-blue-600" />
            Book Video Consultation
          </DialogTitle>
        </DialogHeader>

        {/* Progress Indicator */}
        <div className="flex items-center justify-between mb-6 relative">
          <div className="absolute top-5 left-0 right-0 h-0.5 bg-slate-200 -z-10" />
          <div 
            className="absolute top-5 left-0 h-0.5 bg-blue-600 transition-all duration-300 -z-10"
            style={{ width: `${((step - 1) / 3) * 100}%` }}
          />
          
          {[1, 2, 3, 4].map((num) => (
            <div key={num} className="flex flex-col items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                step >= num ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-500'
              } transition-all duration-300`}>
                {step > num ? <CheckCircle2 className="w-5 h-5" /> : num}
              </div>
              <p className="text-xs mt-2 text-slate-600">
                {num === 1 && "Contact"}
                {num === 2 && "Details"}
                {num === 3 && "Documents"}
                {num === 4 && "Confirm"}
              </p>
            </div>
          ))}
        </div>

        {/* Step 1: Contact Information */}
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Full Name *</Label>
              <Input
                id="name"
                value={formData.user_name}
                onChange={(e) => setFormData({ ...formData, user_name: e.target.value })}
                placeholder="Your full name"
              />
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="email">Email Address *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.user_email}
                  onChange={(e) => setFormData({ ...formData, user_email: e.target.value })}
                  placeholder="your@email.com"
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone Number *</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.user_phone}
                  onChange={(e) => setFormData({ ...formData, user_phone: e.target.value })}
                  placeholder="+91 XXXXX XXXXX"
                />
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="type">Consultation Type</Label>
                <Select
                  value={formData.consultation_type}
                  onValueChange={(val) => setFormData({ ...formData, consultation_type: val })}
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
                  value={formData.preferred_language}
                  onValueChange={(val) => setFormData({ ...formData, preferred_language: val })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="english">English</SelectItem>
                    <SelectItem value="hindi">Hindi</SelectItem>
                    <SelectItem value="tamil">Tamil</SelectItem>
                    <SelectItem value="telugu">Telugu</SelectItem>
                    <SelectItem value="bengali">Bengali</SelectItem>
                    <SelectItem value="marathi">Marathi</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Case Details & Schedule */}
        {step === 2 && (
          <div className="space-y-4">
            <div>
              <Label htmlFor="details">Case Details *</Label>
              <Textarea
                id="details"
                value={formData.case_details}
                onChange={(e) => setFormData({ ...formData, case_details: e.target.value })}
                placeholder="Please describe your case, legal issue, or query in detail..."
                rows={6}
              />
              <p className="text-xs text-slate-500 mt-1">
                Provide as much detail as possible to help the legal officer prepare
              </p>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="date">Preferred Date *</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.requested_date}
                  onChange={(e) => setFormData({ ...formData, requested_date: e.target.value })}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div>
                <Label htmlFor="time">Preferred Time *</Label>
                <Select
                  value={formData.requested_time}
                  onValueChange={(val) => setFormData({ ...formData, requested_time: val })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select time slot" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10:00 AM - 11:00 AM">10:00 AM - 11:00 AM</SelectItem>
                    <SelectItem value="11:00 AM - 12:00 PM">11:00 AM - 12:00 PM</SelectItem>
                    <SelectItem value="12:00 PM - 01:00 PM">12:00 PM - 01:00 PM</SelectItem>
                    <SelectItem value="02:00 PM - 03:00 PM">02:00 PM - 03:00 PM</SelectItem>
                    <SelectItem value="03:00 PM - 04:00 PM">03:00 PM - 04:00 PM</SelectItem>
                    <SelectItem value="04:00 PM - 05:00 PM">04:00 PM - 05:00 PM</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm text-blue-900">
                <Clock className="w-4 h-4 inline mr-2" />
                <strong>Note:</strong> This is your preferred schedule. The final appointment will be confirmed by the admin after assigning an officer.
              </p>
            </div>
          </div>
        )}

        {/* Step 3: Document Upload */}
        {step === 3 && (
          <div className="space-y-4">
            <div>
              <Label>Upload Documents (Optional)</Label>
              <div className="mt-2 border-2 border-dashed border-slate-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
                <input
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="file-upload"
                  disabled={isUploading}
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <Upload className="w-12 h-12 mx-auto mb-4 text-slate-400" />
                  <p className="text-slate-600 mb-2">
                    {isUploading ? "Uploading..." : "Click to upload or drag and drop"}
                  </p>
                  <p className="text-xs text-slate-500">
                    PDF, DOC, DOCX, JPG, PNG (Max 10MB per file)
                  </p>
                </label>
              </div>
            </div>

            {uploadedFiles.length > 0 && (
              <div>
                <Label>Uploaded Documents ({uploadedFiles.length})</Label>
                <div className="space-y-2 mt-2">
                  {uploadedFiles.map((file, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-green-600" />
                        <span className="text-sm font-medium">{file.name}</span>
                      </div>
                      <CheckCircle2 className="w-4 h-4 text-green-600" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
              <p className="text-sm text-amber-900">
                <AlertCircle className="w-4 h-4 inline mr-2" />
                Upload any relevant documents like case papers, legal notices, or court orders to help the officer review your case beforehand.
              </p>
            </div>
          </div>
        )}

        {/* Step 4: Confirmation */}
        {step === 4 && (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-2">Consultation Booked!</h3>
            <p className="text-slate-600 mb-6">
              Your video consultation request has been submitted successfully.
            </p>
            
            <div className="max-w-md mx-auto space-y-3 mb-6">
              <div className="p-4 bg-slate-50 rounded-lg text-left">
                <div className="flex items-center gap-2 mb-2">
                  <Mail className="w-4 h-4 text-slate-600" />
                  <p className="text-sm font-medium">Email Confirmation Sent</p>
                </div>
                <p className="text-xs text-slate-600">
                  Check your email at {formData.user_email}
                </p>
              </div>
              
              <div className="p-4 bg-blue-50 rounded-lg text-left">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-4 h-4 text-blue-600" />
                  <p className="text-sm font-medium">Pending Admin Approval</p>
                </div>
                <p className="text-xs text-blue-900">
                  An officer will be assigned and you'll receive the meeting link via email
                </p>
              </div>
              
              <div className="p-4 bg-purple-50 rounded-lg text-left">
                <div className="flex items-center gap-2 mb-2">
                  <Video className="w-4 h-4 text-purple-600" />
                  <p className="text-sm font-medium">Track in Dashboard</p>
                </div>
                <p className="text-xs text-purple-900">
                  View consultation status in your user dashboard
                </p>
              </div>
            </div>

            <Button onClick={handleClose} className="w-full max-w-md">
              Done
            </Button>
          </div>
        )}

        {/* Action Buttons */}
        {step < 4 && (
          <div className="flex justify-between pt-4 border-t">
            {step > 1 && (
              <Button variant="outline" onClick={() => setStep(step - 1)}>
                Back
              </Button>
            )}
            <div className={step === 1 ? "ml-auto" : ""}>
              {step === 3 ? (
                <Button
                  onClick={handleSubmit}
                  disabled={bookConsultationMutation.isPending}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {bookConsultationMutation.isPending ? "Submitting..." : "Submit Request"}
                </Button>
              ) : (
                <Button onClick={handleNext}>
                  Next
                </Button>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}