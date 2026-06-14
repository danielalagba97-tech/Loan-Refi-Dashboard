import { useState } from "react";
import { Layout } from "@/components/layout";
import { useGetDashboardSummary, useListApplications, useGetAmortizationSchedule, useCreatePayment, getListPaymentsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, DollarSign, Activity, FileText, CheckCircle2, Building, CreditCard, PieChart } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary();
  const { data: applications, isLoading: loadingApps } = useListApplications();
  
  // Show amortization for the most recent active/approved loan, or the first one if none
  const activeApp = applications?.find(a => a.status === 'active') || applications?.[0];
  
  const { data: amortization, isLoading: loadingAmortization } = useGetAmortizationSchedule(
    activeApp?.id || 0,
    { query: { enabled: !!activeApp?.id } }
  );

  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const createPayment = useCreatePayment();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handlePayment = () => {
    if (!activeApp || !paymentAmount) return;
    
    createPayment.mutate({
      data: {
        applicationId: activeApp.id,
        amount: parseFloat(paymentAmount),
        note: "Manual payment via dashboard"
      }
    }, {
      onSuccess: () => {
        setPaymentModalOpen(false);
        setPaymentAmount("");
        queryClient.invalidateQueries({ queryKey: getListPaymentsQueryKey() });
        queryClient.invalidateQueries({ queryKey: ["/api/dashboard/summary"] });
        toast({
          title: "Payment Successful",
          description: `Your payment of $${parseFloat(paymentAmount).toLocaleString()} has been processed.`,
        });
      }
    });
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'active': return <Badge variant="default" className="bg-accent text-accent-foreground hover:bg-accent/90">Active</Badge>;
      case 'approved': return <Badge variant="default" className="bg-green-600 text-white hover:bg-green-700">Approved</Badge>;
      case 'closed': return <Badge variant="secondary">Closed</Badge>;
      case 'pending': default: return <Badge variant="outline" className="border-primary text-primary">Pending Review</Badge>;
    }
  };

  if (loadingSummary || loadingApps) {
    return (
      <Layout>
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="bg-muted/30 border-b border-border pb-12 pt-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
            <div>
              <h1 className="font-serif text-3xl font-bold text-foreground">Welcome back</h1>
              <p className="text-muted-foreground mt-1">Here is the latest overview of your accounts.</p>
            </div>
            
            <div className="flex gap-2">
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 py-1.5 px-3">
                <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                Credit Approved
              </Badge>
              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 py-1.5 px-3">
                <Building className="h-3.5 w-3.5 mr-1" />
                Bank Linked
              </Badge>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
            <Card className="border-border shadow-sm">
              <CardContent className="p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Borrowed</p>
                    <h3 className="text-2xl font-bold mt-2">${(summary?.totalBorrowed || 0).toLocaleString()}</h3>
                  </div>
                  <div className="p-2 bg-primary/10 rounded-md text-primary">
                    <DollarSign className="h-5 w-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-border shadow-sm">
              <CardContent className="p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Paid</p>
                    <h3 className="text-2xl font-bold mt-2">${(summary?.totalPaid || 0).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</h3>
                  </div>
                  <div className="p-2 bg-accent/10 rounded-md text-accent">
                    <Activity className="h-5 w-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-border shadow-sm">
              <CardContent className="p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Avg. Monthly Payment</p>
                    <h3 className="text-2xl font-bold mt-2">${(summary?.avgMonthlyPayment || 0).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</h3>
                  </div>
                  <div className="p-2 bg-blue-500/10 rounded-md text-blue-600">
                    <PieChart className="h-5 w-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-border shadow-sm">
              <CardContent className="p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Active Loans</p>
                    <h3 className="text-2xl font-bold mt-2">{summary?.activeLoans || 0}</h3>
                  </div>
                  <div className="p-2 bg-orange-500/10 rounded-md text-orange-600">
                    <FileText className="h-5 w-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <Card className="border-border shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-border">
                <div>
                  <CardTitle className="font-serif">Amortization Schedule</CardTitle>
                  <CardDescription>
                    {activeApp ? `Projection for ${activeApp.loanType.replace('_', ' ')} loan` : "No active loans"}
                  </CardDescription>
                </div>
                {activeApp && (
                  <Dialog open={paymentModalOpen} onOpenChange={setPaymentModalOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm" className="bg-primary">
                        <CreditCard className="mr-2 h-4 w-4" /> Make Payment
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Make a Payment</DialogTitle>
                        <DialogDescription>
                          Enter the amount you wish to pay towards your loan.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="py-6 space-y-4">
                        <div className="p-4 bg-muted rounded-md flex justify-between">
                          <span className="font-medium text-muted-foreground">Recommended Payment:</span>
                          <span className="font-bold">${activeApp.monthlyPayment.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                        </div>
                        <div className="space-y-2">
                          <Label>Payment Amount ($)</Label>
                          <Input 
                            type="number" 
                            placeholder={activeApp.monthlyPayment.toString()} 
                            value={paymentAmount}
                            onChange={(e) => setPaymentAmount(e.target.value)}
                          />
                        </div>
                        <div className="border border-border rounded-md p-4 flex gap-4 items-center">
                          <div className="h-10 w-16 bg-blue-600 rounded flex items-center justify-center text-white font-bold italic shadow-inner">stripe</div>
                          <div className="text-sm text-muted-foreground">Secure checkout simulation</div>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setPaymentModalOpen(false)}>Cancel</Button>
                        <Button 
                          onClick={handlePayment} 
                          disabled={!paymentAmount || createPayment.isPending}
                        >
                          {createPayment.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                          Confirm Payment
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                )}
              </CardHeader>
              <CardContent className="p-0">
                {loadingAmortization ? (
                  <div className="p-8 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
                ) : amortization ? (
                  <ScrollArea className="h-[400px]">
                    <Table>
                      <TableHeader className="sticky top-0 bg-card z-10 shadow-sm">
                        <TableRow>
                          <TableHead className="w-[80px]">Month</TableHead>
                          <TableHead>Payment</TableHead>
                          <TableHead>Principal</TableHead>
                          <TableHead>Interest</TableHead>
                          <TableHead className="text-right">Balance</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {amortization.entries.map((entry) => (
                          <TableRow key={entry.month}>
                            <TableCell className="font-medium">{entry.month}</TableCell>
                            <TableCell>${entry.payment.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</TableCell>
                            <TableCell>${entry.principal.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</TableCell>
                            <TableCell className="text-muted-foreground">${entry.interest.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</TableCell>
                            <TableCell className="text-right font-semibold">${entry.balance.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </ScrollArea>
                ) : (
                  <div className="p-8 text-center text-muted-foreground">
                    No amortization schedule available.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div>
            <Card className="border-border shadow-sm h-full flex flex-col">
              <CardHeader className="border-b border-border">
                <CardTitle className="font-serif">Recent Applications</CardTitle>
                <CardDescription>History of your loan requests</CardDescription>
              </CardHeader>
              <CardContent className="p-0 flex-1">
                <ScrollArea className="h-[400px]">
                  {applications && applications.length > 0 ? (
                    <div className="divide-y divide-border">
                      {applications.map((app) => (
                        <div key={app.id} className="p-4 hover:bg-muted/50 transition-colors">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-semibold capitalize">{app.loanType.replace('_', ' ')}</h4>
                            {getStatusBadge(app.status)}
                          </div>
                          <div className="flex justify-between text-sm text-muted-foreground">
                            <span>Amount: ${app.loanAmount.toLocaleString()}</span>
                            <span>{app.repaymentYears} Years</span>
                          </div>
                          <div className="mt-2 text-xs text-muted-foreground">
                            Applied: {new Date(app.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 text-center text-muted-foreground">
                      No applications found.
                    </div>
                  )}
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
