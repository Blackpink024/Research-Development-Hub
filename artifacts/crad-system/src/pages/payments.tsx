import { useState } from "react";
import { useListPayments, useSubmitPayment, useVerifyPayment, useListClearanceRequests } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { CreditCard, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatusBadge } from "@/components/status-badge";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  clearanceRequestId: z.coerce.number().min(1, "Select a request"),
  amount: z.coerce.number().min(1, "Amount required"),
  method: z.enum(["Bank Transfer", "Credit Card", "GCash", "Maya"]),
  referenceNumber: z.string().min(4, "Reference number required"),
});

export default function Payments() {
  const { data: payments, isLoading } = useListPayments();
  const { data: requests } = useListClearanceRequests({ status: "Pending Payment" as any });
  
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  
  const submitMutation = useSubmitPayment({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/payments"] });
        queryClient.invalidateQueries({ queryKey: ["/api/clearance"] });
        setOpen(false);
        toast({ title: "Success", description: "Payment submitted successfully." });
        form.reset();
      },
      onError: () => toast({ variant: "destructive", title: "Error", description: "Failed to submit payment." })
    }
  });

  const verifyMutation = useVerifyPayment({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/payments"] });
        queryClient.invalidateQueries({ queryKey: ["/api/clearance"] });
        toast({ title: "Verified", description: "Payment verified successfully." });
      }
    }
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { amount: 500, method: "Bank Transfer", referenceNumber: "" }
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    submitMutation.mutate({ data: values });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display">Payment Management</h1>
          <p className="text-muted-foreground">Process and verify clearance request payments.</p>
        </div>
        
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all">
              <CreditCard className="w-5 h-5 mr-2" /> Submit Payment
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-2xl font-display">Submit Payment Details</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                <FormField control={form.control} name="clearanceRequestId" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Pending Clearance Request</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value?.toString()}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select request" /></SelectTrigger></FormControl>
                      <SelectContent>
                        {requests?.data.map(req => (
                          <SelectItem key={req.id} value={req.id.toString()}>{req.trackingCode} - {req.researchTopic}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage/>
                  </FormItem>
                )} />
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="amount" render={({ field }) => (
                    <FormItem><FormLabel>Amount ($)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage/></FormItem>
                  )} />
                  <FormField control={form.control} name="method" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Payment Method</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Method" /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                          <SelectItem value="Credit Card">Credit Card</SelectItem>
                          <SelectItem value="GCash">GCash</SelectItem>
                          <SelectItem value="Maya">Maya</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage/>
                    </FormItem>
                  )} />
                </div>
                <FormField control={form.control} name="referenceNumber" render={({ field }) => (
                  <FormItem><FormLabel>Reference / Transaction No.</FormLabel><FormControl><Input placeholder="e.g. TXN-123456" {...field} /></FormControl><FormMessage/></FormItem>
                )} />
                <div className="flex justify-end pt-4">
                  <Button type="submit" disabled={submitMutation.isPending} className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700">
                    {submitMutation.isPending ? "Processing..." : "Submit Payment"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-border/50 overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-gray-50/50">
              <TableRow>
                <TableHead>Payment ID</TableHead>
                <TableHead>Request ID</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Ref Number</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array(3).fill(0).map((_, i) => <TableRow key={i}><TableCell colSpan={8} className="h-16 text-center"><div className="animate-pulse h-4 bg-gray-200 rounded w-full"></div></TableCell></TableRow>)
              ) : (
                payments?.data.map((payment) => (
                  <TableRow key={payment.id} className="hover:bg-gray-50/50">
                    <TableCell className="font-mono font-medium">PAY-{payment.id.toString().padStart(4, '0')}</TableCell>
                    <TableCell className="font-mono text-xs">REQ-{payment.clearanceRequestId}</TableCell>
                    <TableCell className="font-bold">${payment.amount.toLocaleString()}</TableCell>
                    <TableCell>{payment.method}</TableCell>
                    <TableCell className="text-muted-foreground">{payment.referenceNumber}</TableCell>
                    <TableCell><StatusBadge status={payment.status} /></TableCell>
                    <TableCell className="text-sm text-muted-foreground">{format(new Date(payment.submittedAt), 'MMM d, yyyy')}</TableCell>
                    <TableCell className="text-right">
                      {payment.status === "Pending" ? (
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                          onClick={() => verifyMutation.mutate({ id: payment.id })}
                          disabled={verifyMutation.isPending}
                        >
                          <CheckCircle2 className="w-4 h-4 mr-2" /> Verify
                        </Button>
                      ) : (
                        <span className="text-xs text-muted-foreground px-2">Processed</span>
                      )}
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
