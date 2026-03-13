import { useListNotifications, useMarkNotificationRead } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Bell, FileText, CreditCard, UserCheck, Calendar, Activity, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Notifications() {
  const { data: notifications, isLoading } = useListNotifications();
  const queryClient = useQueryClient();
  
  const readMutation = useMarkNotificationRead({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/notifications"] })
    }
  });

  const getIcon = (type: string) => {
    switch(type) {
      case 'clearance': return <FileText className="w-5 h-5 text-blue-500" />;
      case 'payment': return <CreditCard className="w-5 h-5 text-emerald-500" />;
      case 'adviser': case 'review': return <UserCheck className="w-5 h-5 text-amber-500" />;
      case 'event': return <Calendar className="w-5 h-5 text-rose-500" />;
      default: return <Activity className="w-5 h-5 text-gray-500" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-display">Notifications</h1>
          <p className="text-muted-foreground">You have {notifications?.unread || 0} unread messages.</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-border/50 overflow-hidden">
        {isLoading ? (
          <div className="p-8 space-y-4">
            {Array(4).fill(0).map((_, i) => <div key={i} className="h-20 bg-gray-100 animate-pulse rounded-lg"></div>)}
          </div>
        ) : notifications?.data.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground flex flex-col items-center">
            <Bell className="w-12 h-12 mb-4 opacity-20" />
            <p className="text-lg font-medium">All caught up!</p>
            <p className="text-sm">No new notifications right now.</p>
          </div>
        ) : (
          <div className="divide-y divide-border/50">
            {notifications?.data.map((note) => (
              <div key={note.id} className={`p-5 flex gap-4 transition-colors hover:bg-gray-50/50 ${!note.read ? 'bg-primary/5' : ''}`}>
                <div className={`mt-1 p-2 rounded-full h-fit flex-shrink-0 ${!note.read ? 'bg-white shadow-sm' : 'bg-gray-100'}`}>
                  {getIcon(note.type)}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <h4 className={`font-medium text-base ${!note.read ? 'text-foreground font-bold' : 'text-foreground/80'}`}>{note.title}</h4>
                    <span className="text-xs text-muted-foreground whitespace-nowrap ml-4">
                      {format(new Date(note.createdAt), 'MMM d, h:mm a')}
                    </span>
                  </div>
                  <p className={`text-sm mt-1 ${!note.read ? 'text-foreground/90' : 'text-muted-foreground'}`}>{note.message}</p>
                </div>
                {!note.read && (
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-primary hover:bg-primary/10 self-center flex-shrink-0"
                    onClick={() => readMutation.mutate({ id: note.id })}
                    disabled={readMutation.isPending}
                    title="Mark as read"
                  >
                    <Check className="w-4 h-4" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
