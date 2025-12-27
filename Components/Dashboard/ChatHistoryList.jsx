import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Calendar } from "lucide-react";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

export default function ChatHistoryList({ chats, isLoading }) {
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
      <h2 className="text-2xl font-bold text-slate-900">Chat History</h2>

      {chats.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <MessageSquare className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-600 mb-4">No chat history yet</p>
            <p className="text-sm text-slate-500">Start a conversation with the DoJ Assistant to see your history here</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {chats.map((chat) => (
            <Card key={chat.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                      <MessageSquare className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">
                        {chat.conversation_title || "Conversation"}
                      </h3>
                      <p className="text-sm text-slate-600">
                        {chat.message_count} messages
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="capitalize">
                    {chat.language || "english"}
                  </Badge>
                </div>

                {chat.last_message && (
                  <div className="p-3 bg-slate-50 rounded-lg mb-3">
                    <p className="text-sm text-slate-700 line-clamp-2">{chat.last_message}</p>
                  </div>
                )}

                {chat.tags && chat.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {chat.tags.map((tag, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <Calendar className="w-4 h-4" />
                  <span>{format(new Date(chat.created_date), "PPP 'at' p")}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}