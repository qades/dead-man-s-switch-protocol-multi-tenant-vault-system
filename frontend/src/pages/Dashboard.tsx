import { useGetCallerUserProfile, useGetVaultStatus } from '../hooks/useQueries';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import StatusCard from '../components/StatusCard';
import VaultManager from '../components/VaultManager';
import GuardianManager from '../components/GuardianManager';
import CheckInCard from '../components/CheckInCard';
import { Loader2 } from 'lucide-react';

export default function Dashboard() {
  const { data: profile, isLoading: profileLoading } = useGetCallerUserProfile();
  const { data: vaultStatus, isLoading: vaultLoading } = useGetVaultStatus();

  if (profileLoading || vaultLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-muted-foreground">Profile not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-foreground">Welcome back, {profile.name}</h1>
        <p className="text-muted-foreground">Manage your secure vault and guardian network</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <StatusCard profile={profile} vaultStatus={vaultStatus} />
        <CheckInCard profile={profile} />
      </div>

      <Tabs defaultValue="vault" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="vault">Vault Manager</TabsTrigger>
          <TabsTrigger value="guardians">Guardian Network</TabsTrigger>
        </TabsList>
        <TabsContent value="vault" className="mt-6">
          <VaultManager vaultStatus={vaultStatus} />
        </TabsContent>
        <TabsContent value="guardians" className="mt-6">
          <GuardianManager vaultStatus={vaultStatus} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
