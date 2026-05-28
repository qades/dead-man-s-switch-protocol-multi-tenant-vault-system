import { useState } from 'react';
import { useSaveCallerUserProfile } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, UserCircle, CheckCircle, ShieldCheck } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

const INTERVALS = {
  daily: BigInt(24 * 60 * 60 * 1_000_000_000),
  weekly: BigInt(7 * 24 * 60 * 60 * 1_000_000_000),
  monthly: BigInt(30 * 24 * 60 * 60 * 1_000_000_000),
};

export default function ProfileSetup() {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [interval, setInterval] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const { mutate: saveProfile, isPending } = useSaveCallerUserProfile();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    saveProfile({
      name: name.trim(),
      lastCheckIn: BigInt(Date.now() * 1_000_000),
      checkInInterval: INTERVALS[interval],
      duressMode: false,
    });
  };

  const progress = (step / 3) * 100;

  return (
    <main className="container mx-auto flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl">
        {/* Progress Header */}
        <div className="mb-8 text-center">
          <h2 className="mb-2 text-3xl font-bold text-foreground">Welcome to Your Vault</h2>
          <p className="text-muted-foreground">Set up your secure profile in a few simple steps</p>
          <div className="mx-auto mt-4 max-w-md">
            <Progress value={progress} className="h-2" />
            <p className="mt-2 text-xs text-muted-foreground">Step {step} of 3</p>
          </div>
        </div>

        {/* Onboarding Steps Image */}
        <div className="mb-8 overflow-hidden rounded-xl border border-border shadow-lg">
          <img 
            src="/assets/generated/onboarding-steps.dim_600x300.png" 
            alt="Onboarding Steps" 
            className="h-auto w-full"
          />
        </div>

        {/* Step Content */}
        {step === 1 && (
          <Card>
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                <UserCircle className="h-10 w-10 text-primary" />
              </div>
              <CardTitle className="text-2xl">What should we call you?</CardTitle>
              <CardDescription>This name personalizes your experience—it's never shared</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Your Name</Label>
                <Input
                  id="name"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoFocus
                />
              </div>
              <Button 
                onClick={() => setStep(2)} 
                className="w-full" 
                disabled={!name.trim()}
              >
                Continue
              </Button>
            </CardContent>
          </Card>
        )}

        {step === 2 && (
          <Card>
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                <img 
                  src="/assets/generated/countdown-timer.dim_128x128.png" 
                  alt="Timer" 
                  className="h-10 w-10"
                />
              </div>
              <CardTitle className="text-2xl">How often can you check in?</CardTitle>
              <CardDescription>
                Choose your check-in frequency. If you miss a check-in, your vault begins the secure release process.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="interval">Check-in Frequency</Label>
                <Select value={interval} onValueChange={(v) => setInterval(v as typeof interval)}>
                  <SelectTrigger id="interval">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">
                      <div className="flex flex-col items-start">
                        <span className="font-medium">Daily</span>
                        <span className="text-xs text-muted-foreground">Check in every 24 hours</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="weekly">
                      <div className="flex flex-col items-start">
                        <span className="font-medium">Weekly (Recommended)</span>
                        <span className="text-xs text-muted-foreground">Check in every 7 days</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="monthly">
                      <div className="flex flex-col items-start">
                        <span className="font-medium">Monthly</span>
                        <span className="text-xs text-muted-foreground">Check in every 30 days</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setStep(1)} className="w-full">
                  Back
                </Button>
                <Button onClick={() => setStep(3)} className="w-full">
                  Continue
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {step === 3 && (
          <Card>
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                <CheckCircle className="h-10 w-10 text-primary" />
              </div>
              <CardTitle className="text-2xl">Ready to secure your vault</CardTitle>
              <CardDescription>Review your settings and create your encrypted vault</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3 rounded-lg border border-border bg-muted/50 p-4">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Name:</span>
                  <span className="text-sm font-medium text-foreground">{name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Check-in Frequency:</span>
                  <span className="text-sm font-medium text-foreground capitalize">{interval}</span>
                </div>
              </div>

              <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
                <div className="mb-3 flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-primary" />
                  <h4 className="text-sm font-semibold text-foreground">What happens next?</h4>
                </div>
                <ul className="space-y-1 text-xs text-muted-foreground">
                  <li>✓ Your vault will be created with vetKeys encryption</li>
                  <li>✓ System guardians will be automatically assigned for key recovery</li>
                  <li>✓ You can start uploading encrypted files immediately</li>
                  <li>✓ Files are encrypted locally before upload—server never sees plaintext</li>
                  <li>✓ Remember to check in regularly to keep your vault secure</li>
                </ul>
              </div>

              <form onSubmit={handleSubmit} className="space-y-2">
                <div className="flex gap-2">
                  <Button type="button" variant="outline" onClick={() => setStep(2)} className="w-full">
                    Back
                  </Button>
                  <Button type="submit" className="w-full" disabled={isPending}>
                    {isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="mr-2 h-4 w-4" />
                        Create My Vault
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  );
}
