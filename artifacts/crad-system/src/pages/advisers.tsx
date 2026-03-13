import { useState } from "react";
import { useListAdvisers, useAssignAdviser, useListClearanceRequests } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { UserCheck, Users, Mail, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatusBadge } from "@/components/status-badge";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default function Advisers() {
  const { data: advisers, isLoading: loadingAdvisers } = useListAdvisers();
  const { data: requests } = useListClearanceRequests({ status: "Payment Verified" as any });
  
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  
  const [selectedReq, setSelectedReq] = useState("");
  const [selectedAdv, setSelectedAdv] = useState("");

  const assignMutation = useAssignAdviser({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/advisers"] });
        queryClient.invalidateQueries({ queryKey: ["/api/clearance"] });
        setOpen(false);
        toast({ title: "Success", description: "Adviser assigned successfully." });
        setSelectedReq(""); setSelectedAdv("");
      }
    }
  });

  const handleAssign = () => {
    if (!selectedReq || !selectedAdv) return;
    assignMutation.mutate({ data: { clearanceRequestId: parseInt(selectedReq), adviserId: parseInt(selectedAdv) } });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display">Adviser Assignment</h1>
          <p className="text-muted-foreground">Manage experts and assign them to verified clearance requests.</p>
        </div>
        
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-violet-600 hover:bg-violet-700 text-white shadow-lg hover:shadow-xl transition-all">
              <UserCheck className="w-5 h-5 mr-2" /> Assign Adviser
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-2xl font-display">Assign Request to Adviser</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Verified Clearance Request</label>
                <Select value={selectedReq} onValueChange={setSelectedReq}>
                  <SelectTrigger><SelectValue placeholder="Select a request needing review" /></SelectTrigger>
                  <SelectContent>
                    {requests?.data.map(req => (
                      <SelectItem key={req.id} value={req.id.toString()}>{req.trackingCode} - {req.researchTopic}</SelectItem>
                    ))}
                    {!requests?.data.length && <SelectItem value="none" disabled>No verified requests available</SelectItem>}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Available Adviser</label>
                <Select value={selectedAdv} onValueChange={setSelectedAdv}>
                  <SelectTrigger><SelectValue placeholder="Select an adviser" /></SelectTrigger>
                  <SelectContent>
                    {advisers?.data.filter(a => a.status === "Available").map(adv => (
                      <SelectItem key={adv.id} value={adv.id.toString()}>{adv.name} ({adv.expertise})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="pt-4 flex justify-end">
                <Button onClick={handleAssign} disabled={!selectedReq || !selectedAdv || assignMutation.isPending} className="bg-violet-600 hover:bg-violet-700">
                  {assignMutation.isPending ? "Assigning..." : "Confirm Assignment"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loadingAdvisers ? (
          Array(6).fill(0).map((_, i) => <div key={i} className="h-48 bg-white rounded-xl shadow-sm border border-border animate-pulse"></div>)
        ) : (
          advisers?.data.map((adviser) => (
            <Card key={adviser.id} className="hover:shadow-md transition-shadow group">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="w-12 h-12 border-2 border-violet-100">
                      <AvatarFallback className="bg-violet-50 text-violet-700 font-bold">
                        {adviser.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-bold font-display text-foreground group-hover:text-violet-700 transition-colors">{adviser.name}</h3>
                      <p className="text-xs text-muted-foreground flex items-center gap-1"><BookOpen className="w-3 h-3"/> {adviser.department}</p>
                    </div>
                  </div>
                  <StatusBadge status={adviser.status} />
                </div>
                
                <div className="space-y-3 pt-4 border-t border-border/50">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground flex items-center gap-2"><Mail className="w-4 h-4"/> Email</span>
                    <span className="font-medium text-foreground truncate pl-2">{adviser.email}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground flex items-center gap-2"><Users className="w-4 h-4"/> Expertise</span>
                    <span className="font-medium text-foreground text-right">{adviser.expertise}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground flex items-center gap-2"><FileText className="w-4 h-4"/> Active Reviews</span>
                    <span className="font-bold text-violet-700 bg-violet-50 px-2 py-0.5 rounded-md">{adviser.activeAssignments}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
