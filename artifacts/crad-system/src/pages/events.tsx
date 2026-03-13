import { useState } from "react";
import { useListEvents, useCreateEvent } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Calendar, MapPin, Clock, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatusBadge } from "@/components/status-badge";
import { useToast } from "@/hooks/use-toast";

export default function Events() {
  const { data: events, isLoading } = useListEvents();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  
  const [form, setForm] = useState({ title: "", description: "", type: "Meeting", location: "", date: "" });

  const createMutation = useCreateEvent({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/events"] });
        setOpen(false);
        toast({ title: "Event Created", description: "The event has been scheduled successfully." });
      }
    }
  });

  const handleSubmit = () => {
    if (!form.title || !form.date) return;
    createMutation.mutate({ data: { ...form, type: form.type as any, organizerId: 1 } });
  };

  const getTypeColor = (type: string) => {
    switch(type) {
      case 'Meeting': return 'bg-blue-100 text-blue-700';
      case 'Seminar': return 'bg-purple-100 text-purple-700';
      case 'Presentation': return 'bg-rose-100 text-rose-700';
      case 'Deadline': return 'bg-red-100 text-red-700';
      case 'Conference': return 'bg-indigo-100 text-indigo-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display">Events & Scheduling</h1>
          <p className="text-muted-foreground">Manage seminars, meetings, and research deadlines.</p>
        </div>
        
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-rose-600 hover:bg-rose-700 text-white shadow-lg hover:shadow-xl transition-all">
              <Plus className="w-5 h-5 mr-2" /> Schedule Event
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-2xl font-display">Create New Event</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Event Title</label>
                <Input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="e.g. Final Defense Presentation" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Event Type</label>
                  <Select value={form.type} onValueChange={v => setForm({...form, type: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Meeting">Meeting</SelectItem>
                      <SelectItem value="Seminar">Seminar</SelectItem>
                      <SelectItem value="Presentation">Presentation</SelectItem>
                      <SelectItem value="Deadline">Deadline</SelectItem>
                      <SelectItem value="Conference">Conference</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Date & Time</label>
                  <Input type="datetime-local" value={form.date} onChange={e => setForm({...form, date: e.target.value})} />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Location / Link</label>
                <Input value={form.location} onChange={e => setForm({...form, location: e.target.value})} placeholder="Room 302 or Zoom Link" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <Input value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Brief agenda..." />
              </div>
              <div className="pt-4 flex justify-end">
                <Button onClick={handleSubmit} disabled={!form.title || !form.date || createMutation.isPending} className="bg-rose-600 hover:bg-rose-700">
                  {createMutation.isPending ? "Creating..." : "Save Event"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          Array(6).fill(0).map((_, i) => <div key={i} className="h-40 bg-white rounded-xl shadow-sm border border-border animate-pulse"></div>)
        ) : (
          events?.data.map((event) => (
            <Card key={event.id} className="hover:shadow-md transition-shadow group relative overflow-hidden">
              <div className={`absolute top-0 left-0 w-1 h-full ${getTypeColor(event.type).split(' ')[0]}`}></div>
              <CardContent className="p-5 pl-6">
                <div className="flex justify-between items-start mb-2">
                  <span className={`text-xs font-bold px-2 py-1 rounded-md ${getTypeColor(event.type)}`}>
                    {event.type}
                  </span>
                  <StatusBadge status={event.status} />
                </div>
                <h3 className="font-bold font-display text-lg mt-2 mb-1 group-hover:text-rose-600 transition-colors line-clamp-1">{event.title}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-4 h-10">{event.description}</p>
                
                <div className="space-y-2 text-sm font-medium">
                  <div className="flex items-center gap-2 text-foreground/80">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    {format(new Date(event.date), 'MMM d, yyyy • h:mm a')}
                  </div>
                  <div className="flex items-center gap-2 text-foreground/80">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    <span className="truncate">{event.location}</span>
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
