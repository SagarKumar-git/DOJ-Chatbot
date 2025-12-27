import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Video, Send, MessageCircle } from "lucide-react";
import { format } from "date-fns";

export default function LiveCommunicationPanel({ users, adminId }) {
  const [selectedUser, setSelectedUser] = useState(null);
  const [messageInput, setMessageInput] = useState("");
  const [messages, setMessages] = useState([]);

  const activeUsers = users.filter(u => u.role === 'user').slice(0, 10);

  const handleSendMessage = () => {
    if (!messageInput.trim() || !selectedUser) return;

    const newMessage = {
      id: Date.now(),
      from: "admin",
      content: messageInput,
      timestamp: new Date()
    };

    setMessages([...messages, newMessage]);
    setMessageInput("");
  };

  const handleStartVideoCall = () => {
    if (!selectedUser) return;
    // Generate Jitsi meeting link
    const meetingId = `doj-${selectedUser.id.slice(0, 8)}-${Date.now()}`;
    const meetingLink = `https://meet.jit.si/${meetingId}`;
    
    window.open(meetingLink, '_blank');
  };

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      {/* User List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Active Users</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="max-h-[600px] overflow-y-auto">
            {activeUsers.map(user => (
              <button
                key={user.id}
                onClick={() => setSelectedUser(user)}
                className={`w-full p-4 border-b hover:bg-slate-50 transition-colors text-left ${
                  selectedUser?.id === user.id ? 'bg-blue-50' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{user.full_name}</p>
                    <p className="text-xs text-slate-500">{user.email}</p>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    Online
                  </Badge>
                </div>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Chat Interface */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">
                {selectedUser ? selectedUser.full_name : "Select a user"}
              </CardTitle>
              {selectedUser && (
                <p className="text-sm text-slate-500">{selectedUser.email}</p>
              )}
            </div>
            {selectedUser && (
              <Button
                onClick={handleStartVideoCall}
                className="bg-green-600 hover:bg-green-700"
              >
                <Video className="w-4 h-4 mr-2" />
                Start Video Call
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {selectedUser ? (
            <>
              {/* Messages */}
              <div className="h-[400px] overflow-y-auto mb-4 p-4 bg-slate-50 rounded-lg">
                {messages.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-slate-500">
                    <div className="text-center">
                      <MessageCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p>No messages yet. Start the conversation!</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {messages.map(msg => (
                      <div
                        key={msg.id}
                        className={`flex ${msg.from === 'admin' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[70%] p-3 rounded-lg ${
                            msg.from === 'admin'
                              ? 'bg-blue-600 text-white'
                              : 'bg-white border'
                          }`}
                        >
                          <p className="text-sm">{msg.content}</p>
                          <p className={`text-xs mt-1 ${
                            msg.from === 'admin' ? 'text-blue-200' : 'text-slate-500'
                          }`}>
                            {format(msg.timestamp, "p")}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Input */}
              <div className="flex gap-2">
                <Input
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Type your message..."
                  className="flex-1"
                />
                <Button onClick={handleSendMessage}>
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </>
          ) : (
            <div className="h-[500px] flex items-center justify-center text-slate-500">
              <div className="text-center">
                <MessageCircle className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium">Select a user to start communication</p>
                <p className="text-sm mt-2">Choose from the list on the left</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}