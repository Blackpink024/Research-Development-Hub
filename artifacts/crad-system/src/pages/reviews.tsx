import { useState } from "react";
import { useListReviews, useSubmitReview, useListClearanceRequests } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { ClipboardCheck, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { StatusBadge } from "@/components/status-badge";
import { useToast } from "@/hooks/use-toast";

export default function Reviews() {
  const { data: reviews, isLoading } = useListReviews();
  const { data: requests } = useListClearanceRequests({ status: "Under Review" as any });
  
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  
  const [selectedReq, setSelectedReq] = useState("");
  const [feedback, setFeedback] = useState("");
  const [status, setStatus] = useState("Approved");

  const submitMutation = useSubmitReview({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/reviews"] });
        queryClient.invalidateQueries({ queryKey: ["/api/clearance"] });
        setOpen(false);
        toast({ title: "Review Submitted", description: "The clearance request has been updated." });
        setSelectedReq(""); setFeedback(""); setStatus("Approved");
      }
    }
  });

  const handleSubmit = () => {
    if (!selectedReq || !feedback) return;
    submitMutation.mutate({ 
      data: { 
        clearanceRequestId: parseInt(selectedReq), 
        adviserId: 1, // Mock current user as adviser 1
        feedback, 
        status: status as any
      } 
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display">Review & Approval</h1>
          <p className="text-muted-foreground">Evaluate research proposals and provide feedback.</p>
        </div>
        
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-amber-600 hover:bg-amber-700 text-white shadow-lg hover:shadow-xl transition-all">
              <ClipboardCheck className="w-5 h-5 mr-2" /> Submit Review
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle className="text-2xl font-display">Submit Adviser Review</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Request Under Review</label>
                <Select value={selectedReq} onValueChange={setSelectedReq}>
                  <SelectTrigger><SelectValue placeholder="Select assigned request" /></SelectTrigger>
                  <SelectContent>
                    {requests?.data.map(req => (
                      <SelectItem key={req.id} value={req.id.toString()}>{req.trackingCode} - {req.researchTopic}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Review Feedback</label>
                <Textarea 
                  placeholder="Provide detailed feedback on methodology, budget, etc." 
                  className="min-h-[150px]"
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Decision</label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Approved">Approved - Proceed to Scheduling</SelectItem>
                    <SelectItem value="Revision Required">Revision Required</SelectItem>
                    <SelectItem value="Rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="pt-4 flex justify-end">
                <Button onClick={handleSubmit} disabled={!selectedReq || !feedback || submitMutation.isPending} className="bg-amber-600 hover:bg-amber-700">
                  {submitMutation.isPending ? "Submitting..." : "Submit Final Review"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-border/50 overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-gray-50/50">
              <TableRow>
                <TableHead>Review ID</TableHead>
                <TableHead>Request Ref</TableHead>
                <TableHead>Adviser</TableHead>
                <TableHead className="w-1/3">Feedback Snapshot</TableHead>
                <TableHead>Decision</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array(3).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={7} className="h-16"><div className="animate-pulse h-4 bg-gray-200 rounded w-full"></div></TableCell></TableRow>)
              ) : (
                reviews?.data.map((review) => (
                  <TableRow key={review.id} className="hover:bg-gray-50/50">
                    <TableCell className="font-mono text-xs">REV-{review.id}</TableCell>
                    <TableCell className="font-mono text-xs font-semibold">REQ-{review.clearanceRequestId}</TableCell>
                    <TableCell className="font-medium">{review.adviserName}</TableCell>
                    <TableCell className="max-w-[200px] truncate text-muted-foreground text-sm" title={review.feedback}>
                      {review.feedback}
                    </TableCell>
                    <TableCell><StatusBadge status={review.status} /></TableCell>
                    <TableCell className="text-sm text-muted-foreground">{format(new Date(review.createdAt), 'MMM d, yyyy')}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-amber-600">
                        <MessageSquare className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
