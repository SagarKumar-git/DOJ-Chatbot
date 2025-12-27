import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { MessageSquare, FileText, Video, Send, Eye } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

export default function UserManagementTable({ users, searchQuery, filterState, adminId }) {
  const [selectedUser, setSelectedUser] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [messageContent, setMessageContent] = useState("");
  const queryClient = useQueryClient();

  const filteredUsers = users.filter(user => {
    const matchesSearch = searchQuery === "" || 
      user.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesSearch && user.role !== 'admin';
  });

  const { data: userCases = [] } = useQuery({
    queryKey: ['userCases', selectedUser?.id],
    queryFn: () => base44.entities.TrackedCase.filter({ user_id: selectedUser.id }),
    enabled: !!selectedUser,
    initialData: []
  });

  const { data: userConsultations = [] } = useQuery({
    queryKey: ['userConsultations', selectedUser?.id],
    queryFn: () => base44.entities.VideoConsultation.filter({ user_id: selectedUser.id }),
    enabled: !!selectedUser,
    initialData: []
  });

  const { data: userChats = [] } = useQuery({
    queryKey: ['userChats', selectedUser?.id],
    queryFn: () => base44.entities.ChatHistory.filter({ user_id: selectedUser.id }),
    enabled: !!selectedUser,
    initialData: []
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (data) => {
      await base44.entities.AdminMessage.create(data);
      await base44.integrations.Core.SendEmail({
        to: selectedUser.email,
        subject: "Message from DoJ Administrator",
        body: `Dear ${selectedUser.full_name},\n\nYou have received a message from DoJ Administration:\n\n${messageContent}\n\nPlease login to your dashboard to view and respond.\n\nRegards,\nDepartment of Justice`
      });
    },
    onSuccess: () => {
      toast.success("Message sent successfully!");
      setMessageContent("");
      queryClient.invalidateQueries({ queryKey: ['adminMessages'] });
    }
  });

  const handleViewDetails = (user) => {
    setSelectedUser(user);
    setIsDetailModalOpen(true);
  };

  const handleSendMessage = () => {
    if (!messageContent.trim()) {
      toast.error("Please enter a message");
      return;
    }

    sendMessageMutation.mutate({
      user_id: selectedUser.id,
      admin_id: adminId,
      message_type: "text",
      message_content: messageContent,
      priority: "medium"
    });
  };

  return (
    <>
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead>User Details</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Registered</TableHead>
                  <TableHead>Activity</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user) => (
                  <TableRow key={user.id} className="hover:bg-slate-50">
                    <TableCell>
                      <div>
                        <p className="font-medium">{user.full_name}</p>
                        <p className="text-xs text-slate-500">ID: {user.id.slice(0, 8)}...</p>
                      </div>
                    </TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell className="text-sm">
                      {format(new Date(user.created_date), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Badge variant="outline" className="text-xs">
                          <FileText className="w-3 h-3 mr-1" />
                          Cases
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          <Video className="w-3 h-3 mr-1" />
                          Consult
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewDetails(user)}
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* User Details Modal */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>User Profile: {selectedUser?.full_name}</DialogTitle>
          </DialogHeader>

          {selectedUser && (
            <div className="space-y-6 mt-4">
              {/* Basic Info */}
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-lg">
                  <p className="text-sm text-slate-600 mb-1">Email</p>
                  <p className="font-medium">{selectedUser.email}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-lg">
                  <p className="text-sm text-slate-600 mb-1">User ID</p>
                  <p className="font-medium text-xs">{selectedUser.id}</p>
                </div>
              </div>

              {/* Tracked Cases */}
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Tracked Cases ({userCases.length})
                </h3>
                {userCases.length > 0 ? (
                  <div className="space-y-2">
                    {userCases.map(caseItem => (
                      <div key={caseItem.id} className="p-3 bg-blue-50 rounded-lg">
                        <p className="font-medium text-sm">{caseItem.case_title}</p>
                        <p className="text-xs text-slate-600">CNR: {caseItem.cnr_number}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">No cases tracked</p>
                )}
              </div>

              {/* Consultations */}
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Video className="w-5 h-5" />
                  Consultations ({userConsultations.length})
                </h3>
                {userConsultations.length > 0 ? (
                  <div className="space-y-2">
                    {userConsultations.map(consultation => (
                      <div key={consultation.id} className="p-3 bg-green-50 rounded-lg">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-medium text-sm capitalize">
                              {consultation.consultation_type.replace(/_/g, ' ')}
                            </p>
                            <p className="text-xs text-slate-600">
                              {format(new Date(consultation.created_date), "PPP")}
                            </p>
                          </div>
                          <Badge>{consultation.status}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">No consultations booked</p>
                )}
              </div>

              {/* Chat History */}
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  Chat History ({userChats.length})
                </h3>
                {userChats.length > 0 ? (
                  <div className="space-y-2">
                    {userChats.map(chat => (
                      <div key={chat.id} className="p-3 bg-purple-50 rounded-lg">
                        <p className="text-sm">{chat.conversation_title}</p>
                        <p className="text-xs text-slate-600">
                          {chat.message_count} messages • {format(new Date(chat.created_date), "PPP")}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">No chat history</p>
                )}
              </div>

              {/* Send Message */}
              <div className="border-t pt-4">
                <h3 className="font-semibold mb-3">Send Message to User</h3>
                <Textarea
                  value={messageContent}
                  onChange={(e) => setMessageContent(e.target.value)}
                  placeholder="Type your message here..."
                  rows={4}
                  className="mb-3"
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={sendMessageMutation.isPending}
                  className="w-full"
                >
                  <Send className="w-4 h-4 mr-2" />
                  {sendMessageMutation.isPending ? "Sending..." : "Send Message"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}