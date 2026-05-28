import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { UserProfile } from '../backend';
import { Clock, Shield, AlertTriangle, CheckCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface StatusCardProps {
  profile: UserProfile;
  vaultStatus?: {
    files: any[];
    keyShares: any[];
    threshold: bigint;
    releaseTime: bigint;
  };
}

export default function StatusCard({ profile, vaultStatus }: StatusCardProps) {
  const lastCheckIn = new Date(Number(profile.lastCheckIn) / 1_000_000);
  const intervalMs = Number(profile.checkInInterval) / 1_000_000;
  const nextCheckIn = new Date(lastCheckIn.getTime() + intervalMs);
  const now = new Date();
  const isOverdue = now > nextCheckIn;
  const timeUntilNext = nextCheckIn.getTime() - now.getTime();
  const hoursUntilNext = Math.floor(timeUntilNext / (1000 * 60 * 60));

  const validatedShares = vaultStatus?.keyShares.filter((s) => s.validated).length || 0;
  const totalShares = vaultStatus?.keyShares.length || 0;
  const threshold = Number(vaultStatus?.threshold || 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          Vault Status
        </CardTitle>
        <CardDescription>Current security status and metrics</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Last Check-in</span>
          </div>
          <span className="text-sm font-medium">{formatDistanceToNow(lastCheckIn, { addSuffix: true })}</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {isOverdue ? (
              <AlertTriangle className="h-4 w-4 text-destructive" />
            ) : (
              <CheckCircle className="h-4 w-4 text-green-500" />
            )}
            <span className="text-sm text-muted-foreground">Next Check-in</span>
          </div>
          {isOverdue ? (
            <Badge variant="destructive">Overdue</Badge>
          ) : (
            <span className="text-sm font-medium">
              {hoursUntilNext > 24
                ? `${Math.floor(hoursUntilNext / 24)} days`
                : `${hoursUntilNext} hours`}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Encrypted Files</span>
          <Badge variant="outline">{vaultStatus?.files.length || 0}</Badge>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Guardian Shares</span>
          <Badge variant="outline">
            {validatedShares}/{totalShares} validated
          </Badge>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Threshold</span>
          <Badge variant="secondary">{threshold} required</Badge>
        </div>

        {profile.duressMode && (
          <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              <span className="text-sm font-medium text-destructive">Duress Mode Active</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
