import { useState } from "react";
import { useLocation } from "wouter";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useCalculateQuote, useCreateApplication } from "@workspace/api-client-react";
import { CheckCircle2, ChevronRight, ArrowLeft, Loader2 } from "lucide-react";

const step1Schema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  relationshipStatus: z.enum(["single", "married", "divorced", "widowed", "domestic_partnership"]),
  country: z.string().min(2, "Country is required"),
  address: z.string().min(5, "Address is required"),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  phone: z.string().optional().or(z.literal("")),
});

const step2Schema = z.object({
  loanAmount: z.number().min(1000, "Minimum amount is $1,000").max(100000, "Maximum amount is $100,000"),
  loanType: z.enum(["student", "mortgage", "auto", "personal", "medical", "credit_card", "business", "other"]),
  repaymentYears: z.number().min(3).max(9),
});

type Step1Data = z.infer<typeof step1Schema>;
type Step2Data = z.infer<typeof step2Schema>;

export default function Apply() {
  const [, setLocation] = useLocation();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [formData, setFormData] = useState<Partial<Step1Data & Step2Data>>({});
  
  const calculateQuote = useCalculateQuote();
  const createApplication = useCreateApplication();

  const form1 = useForm<Step1Data>({
    resolver: zodResolver(step1Schema),
    defaultValues: { fullName: "", country: "USA", address: "", email: "", phone: "", relationshipStatus: "single" }
  });

  const form2 = useForm<Step2Data>({
    resolver: zodResolver(step2Schema),
    defaultValues: { loanAmount: 10000, loanType: "personal", repaymentYears: 5 }
  });

  const onStep1Submit = (data: Step1Data) => {
    setFormData(prev => ({ ...prev, ...data }));
    setStep(2);
  };

  const onStep2Submit = (data: Step2Data) => {
    setFormData(prev => ({ ...prev, ...data }));
    
    // Get quote
    calculateQuote.mutate({
      data: {
        loanAmount: data.loanAmount,
        repaymentYears: data.repaymentYears,
      }
    }, {
      onSuccess: () => setStep(3)
    });
  };

  const onFinalSubmit = () => {
    if (!formData.fullName || !formData.loanAmount) return;
    
    createApplication.mutate({
      data: {
        fullName: formData.fullName,
        relationshipStatus: formData.relationshipStatus as any,
        country: formData.country!,
        address: formData.address!,
        email: formData.email,
        phone: formData.phone,
        loanAmount: formData.loanAmount,
        loanType: formData.loanType as any,
        repaymentYears: formData.repaymentYears!,
      }
    }, {
      onSuccess: () => setStep(4)
    });
  };

  return (
    <Layout>
      <div className="container max-w-3xl mx-auto px-4 py-12">
        <div className="mb-8">
          <div className="flex items-center justify-between relative">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-muted z-0"></div>
            <div className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-primary z-0 transition-all duration-300" style={{ width: `${((step - 1) / 3) * 100}%` }}></div>
            
            {[1, 2, 3, 4].map((s) => (
              <div key={s} className={`relative z-10 flex items-center justify-center w-10 h-10 rounded-full border-2 transition-colors ${step >= s ? 'bg-primary border-primary text-primary-foreground' : 'bg-background border-muted text-muted-foreground'}`}>
                {step > s ? <CheckCircle2 className="h-5 w-5" /> : <span className="font-semibold">{s}</span>}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2 px-1 text-xs font-medium text-muted-foreground">
            <span>Personal</span>
            <span>Details</span>
            <span>Review</span>
            <span>Success</span>
          </div>
        </div>

        {step === 1 && (
          <Card className="shadow-lg border-border">
            <CardHeader className="bg-muted/30 border-b border-border pb-6">
              <CardTitle className="font-serif text-2xl">Personal Information</CardTitle>
              <CardDescription>Tell us a bit about yourself to get started.</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <form id="step1-form" onSubmit={form1.handleSubmit(onStep1Submit)} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input id="fullName" {...form1.register("fullName")} placeholder="Jane Doe" />
                  {form1.formState.errors.fullName && <p className="text-sm text-destructive">{form1.formState.errors.fullName.message}</p>}
                </div>
                
                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label>Relationship Status</Label>
                    <Controller
                      control={form1.control}
                      name="relationshipStatus"
                      render={({ field }) => (
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="single">Single</SelectItem>
                            <SelectItem value="married">Married</SelectItem>
                            <SelectItem value="divorced">Divorced</SelectItem>
                            <SelectItem value="widowed">Widowed</SelectItem>
                            <SelectItem value="domestic_partnership">Domestic Partnership</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="country">Country</Label>
                    <Input id="country" {...form1.register("country")} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Home Address</Label>
                  <Input id="address" {...form1.register("address")} />
                  {form1.formState.errors.address && <p className="text-sm text-destructive">{form1.formState.errors.address.message}</p>}
                </div>

                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email (Optional)</Label>
                    <Input id="email" type="email" {...form1.register("email")} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone (Optional)</Label>
                    <Input id="phone" type="tel" {...form1.register("phone")} />
                  </div>
                </div>
              </form>
            </CardContent>
            <CardFooter className="flex justify-end border-t border-border pt-6 bg-muted/10">
              <Button type="submit" form="step1-form" className="px-8">
                Continue <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </CardFooter>
          </Card>
        )}

        {step === 2 && (
          <Card className="shadow-lg border-border">
            <CardHeader className="bg-muted/30 border-b border-border pb-6">
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => setStep(1)} className="h-8 w-8 rounded-full">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <div>
                  <CardTitle className="font-serif text-2xl">Loan Details</CardTitle>
                  <CardDescription>Customize your consolidation plan.</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <form id="step2-form" onSubmit={form2.handleSubmit(onStep2Submit)} className="space-y-8">
                <div className="space-y-4">
                  <div className="flex justify-between items-end">
                    <Label className="text-base">Loan Amount</Label>
                    <span className="font-serif text-3xl font-semibold text-primary">
                      ${form2.watch("loanAmount").toLocaleString()}
                    </span>
                  </div>
                  <Controller
                    control={form2.control}
                    name="loanAmount"
                    render={({ field }) => (
                      <Slider
                        min={1000}
                        max={100000}
                        step={1000}
                        value={[field.value]}
                        onValueChange={(vals) => field.onChange(vals[0])}
                        className="py-4"
                      />
                    )}
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>$1,000</span>
                    <span>$100,000</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Loan Type</Label>
                  <Controller
                    control={form2.control}
                    name="loanType"
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <SelectTrigger className="h-12">
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="personal">Personal Consolidation</SelectItem>
                          <SelectItem value="credit_card">Credit Card Refinance</SelectItem>
                          <SelectItem value="student">Student Loan Refinance</SelectItem>
                          <SelectItem value="auto">Auto Loan Refinance</SelectItem>
                          <SelectItem value="medical">Medical Debt</SelectItem>
                          <SelectItem value="business">Business Expansion</SelectItem>
                          <SelectItem value="mortgage">Mortgage Modification</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-end">
                    <Label className="text-base">Repayment Timeline</Label>
                    <span className="font-semibold text-xl">
                      {form2.watch("repaymentYears")} years
                    </span>
                  </div>
                  <Controller
                    control={form2.control}
                    name="repaymentYears"
                    render={({ field }) => (
                      <div className="flex gap-2">
                        {[3, 4, 5, 6, 7, 8, 9].map((year) => (
                          <Button
                            key={year}
                            type="button"
                            variant={field.value === year ? "default" : "outline"}
                            className="flex-1 h-12"
                            onClick={() => field.onChange(year)}
                          >
                            {year}
                          </Button>
                        ))}
                      </div>
                    )}
                  />
                </div>
              </form>
            </CardContent>
            <CardFooter className="flex justify-end border-t border-border pt-6 bg-muted/10">
              <Button 
                type="submit" 
                form="step2-form" 
                className="px-8"
                disabled={calculateQuote.isPending}
              >
                {calculateQuote.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Calculate Quote <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </CardFooter>
          </Card>
        )}

        {step === 3 && (
          <Card className="shadow-lg border-border">
            <CardHeader className="bg-primary text-primary-foreground pb-8">
              <div className="flex items-center gap-4 mb-4">
                <Button variant="ghost" size="icon" onClick={() => setStep(2)} className="h-8 w-8 rounded-full hover:bg-primary-foreground/20 text-primary-foreground">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <div>
                  <CardTitle className="font-serif text-2xl text-primary-foreground">Review & Quote</CardTitle>
                  <CardDescription className="text-primary-foreground/80">Your personalized refinancing offer.</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="-mt-6">
              <div className="bg-card rounded-xl p-6 shadow-md border border-border">
                {calculateQuote.data ? (
                  <div className="space-y-6">
                    <div className="text-center py-6 border-b border-border">
                      <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Estimated Monthly Payment</p>
                      <h3 className="font-serif text-5xl font-bold text-accent">
                        ${calculateQuote.data.monthlyPayment.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </h3>
                      <p className="text-sm text-muted-foreground mt-2">
                        For {calculateQuote.data.repaymentYears * 12} months at {(calculateQuote.data.interestRate * 100).toFixed(2)}% fixed APR
                      </p>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-y-4 gap-x-8 py-2">
                      <div>
                        <p className="text-sm text-muted-foreground">Principal Amount</p>
                        <p className="font-semibold">${calculateQuote.data.loanAmount.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Total Interest</p>
                        <p className="font-semibold">${calculateQuote.data.totalInterest.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                      </div>
                      <div className="col-span-2 pt-4 border-t border-border">
                        <div className="flex justify-between items-center">
                          <p className="font-medium">Total Repayment</p>
                          <p className="font-bold text-lg">${calculateQuote.data.totalPayment.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="py-12 flex justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
                )}
              </div>
              
              <div className="mt-8 bg-muted/50 p-4 rounded-lg text-sm text-muted-foreground border border-border">
                By submitting this application, you authorize LoanFlow to verify your information. This is a soft credit pull and will not affect your credit score.
              </div>
            </CardContent>
            <CardFooter className="flex justify-end border-t border-border pt-6">
              <Button 
                onClick={onFinalSubmit} 
                className="w-full sm:w-auto px-8 py-6 h-auto text-lg"
                disabled={createApplication.isPending}
              >
                {createApplication.isPending ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : null}
                Submit Application
              </Button>
            </CardFooter>
          </Card>
        )}

        {step === 4 && (
          <Card className="shadow-lg border-border text-center py-12">
            <CardContent className="space-y-6 flex flex-col items-center">
              <div className="h-24 w-24 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mb-4">
                <CheckCircle2 className="h-12 w-12" />
              </div>
              <h2 className="font-serif text-3xl font-bold">Application Received</h2>
              <p className="text-muted-foreground max-w-md mx-auto leading-relaxed">
                Thank you, {formData.fullName}. Your application has been successfully submitted. Our underwriting team is reviewing your profile and you will be notified shortly.
              </p>
              
              <div className="pt-8">
                <Button onClick={() => setLocation("/dashboard")} className="px-8 py-6 h-auto text-base">
                  Go to Dashboard
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
