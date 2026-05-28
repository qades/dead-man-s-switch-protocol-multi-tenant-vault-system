import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useCheckIn, useActivateDuressMode } from '../hooks/useQueries';
import type { UserProfile } from '../backend';
import { CheckCircle, AlertTriangle, Loader2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface CheckInCardProps {
  profile: UserProfile;
}

export default function CheckInCard({ profile }: CheckInCardProps) {
  const { mutate: checkIn, isPending: checkingIn } = useCheckIn();
  const { mutate: activateDuress, isPending: activatingDuress } = useActivateDuressMode();
  const [showDuressConfirm, setShowDuressConfirm] = useState(false);

  const handleCheckIn = () => {
    checkIn();
  };

  const handleDuressMode = () => {
    activateDuress();
    setShowDuressConfirm(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CheckCircle className="h-5 w-5 text-primary" />
          Check-In Control
        </CardTitle>
        <CardDescription>Confirm your presence to prevent vault release</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-lg border border-border bg-muted/50 p-4">
          <p className="mb-2 text-sm font-medium text-foreground">Regular Check-In</p>
          <p className="mb-4 text-xs text-muted-foreground">
            Perform a standard check-in to reset your countdown timer and confirm you're safe.
          </p>
          <Button onClick={handleCheckIn} disabled={checkingIn} className="w-full">
            {checkingIn ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Checking In...
              </>
            ) : (
              <>
                <CheckCircle className="mr-2 h-4 w-4" />
                Perform Check-In
              </>
            )}
          </Button>
        </div>

        <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-4">
          <p className="mb-2 text-sm font-medium text-destructive">Duress Mode</p>
          <p className="mb-4 text-xs text-muted-foreground">
            Activate if you're under threat. This triggers an alternative release protocol.
          </p>
          <AlertDialog open={showDuressConfirm} onOpenChange={setShowDuressConfirm}>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" className="w-full" disabled={activatingDuress}>
                <AlertTriangle className="mr-2 h-4 w-4" />
                Activate Duress Mode
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Confirm Duress Mode Activation</AlertDialogTitle>
                <AlertDialogDescription>
                  This will activate the duress protocol and trigger an alternative vault release path.
                  Only use this if you are under threat or coercion. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDuressMode} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Confirm Activation
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        <div className="rounded-lg border border-border bg-card p-3">
          <p className="text-xs text-muted-foreground">
            <strong>Note:</strong> If you fail to check in within your configured interval, the system
            will automatically begin the vault release process.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
