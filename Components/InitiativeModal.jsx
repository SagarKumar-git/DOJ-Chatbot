import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Download, Calendar, TrendingUp } from "lucide-react";
import ReactMarkdown from "react-markdown";

export default function InitiativeModal({ initiative, open, onClose }) {
  if (!initiative) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div>
              <DialogTitle className="text-2xl mb-2">{initiative.title}</DialogTitle>
              <div className="flex gap-2 flex-wrap">
                <Badge className="capitalize">{initiative.category?.replace(/_/g, ' ')}</Badge>
                <Badge variant="outline" className="capitalize">{initiative.status}</Badge>
                {initiative.launch_date && (
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(initiative.launch_date).getFullYear()}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Description */}
          <div>
            <h3 className="font-semibold text-lg mb-2">Overview</h3>
            <p className="text-slate-600 leading-relaxed">{initiative.description}</p>
          </div>

          {/* Detailed Content */}
          {initiative.detailed_content && (
            <div>
              <h3 className="font-semibold text-lg mb-2">Details</h3>
              <div className="prose prose-sm max-w-none">
                <ReactMarkdown>{initiative.detailed_content}</ReactMarkdown>
              </div>
            </div>
          )}

          {/* Statistics */}
          {initiative.statistics && Object.keys(initiative.statistics).length > 0 && (
            <div>
              <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Key Metrics
              </h3>
              <div className="grid md:grid-cols-3 gap-4">
                {Object.entries(initiative.statistics).map(([key, value]) => (
                  <div key={key} className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg">
                    <p className="text-sm text-blue-700 mb-1 capitalize">{key.replace(/_/g, ' ')}</p>
                    <p className="text-2xl font-bold text-blue-900">{value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Documents */}
          {initiative.documents && initiative.documents.length > 0 && (
            <div>
              <h3 className="font-semibold text-lg mb-3">Related Documents</h3>
              <div className="space-y-2">
                {initiative.documents.map((doc, idx) => (
                  <a
                    key={idx}
                    href={doc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                  >
                    <span className="text-sm font-medium text-slate-700">{doc.title}</span>
                    <Download className="w-4 h-4 text-slate-400" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Website Link */}
          {initiative.website_url && (
            <div>
              <Button
                onClick={() => window.open(initiative.website_url, '_blank')}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                Visit Official Website
                <ExternalLink className="w-4 h-4 ml-2" />
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}