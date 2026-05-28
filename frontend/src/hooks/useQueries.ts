import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { UserProfile, EncryptedFile, KeyShare } from '../backend';
import { Principal } from '@icp-sdk/core/principal';
import { ExternalBlob } from '../backend';
import { toast } from 'sonner';

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      toast.success('Profile created successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to save profile: ${error.message}`);
    },
  });
}

export function useCheckIn() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.checkIn();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      toast.success('Check-in successful');
    },
    onError: (error: Error) => {
      toast.error(`Check-in failed: ${error.message}`);
    },
  });
}

export function useActivateDuressMode() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.activateDuressMode();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      toast.warning('Duress mode activated');
    },
    onError: (error: Error) => {
      toast.error(`Failed to activate duress mode: ${error.message}`);
    },
  });
}

export function useUploadEncryptedFile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ 
      id, 
      name, 
      content, 
      recipients = [] 
    }: { 
      id: string; 
      name: string; 
      content: ExternalBlob; 
      recipients?: string[];
    }) => {
      if (!actor) throw new Error('Actor not available');
      
      // Convert recipient strings to Principal objects
      const recipientPrincipals = recipients.map(r => Principal.fromText(r));
      
      return actor.uploadEncryptedFile(id, name, content, recipientPrincipals);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['encryptedFiles'] });
      queryClient.invalidateQueries({ queryKey: ['vaultStatus'] });
    },
    onError: (error: Error) => {
      toast.error(`Upload failed: ${error.message}`);
    },
  });
}

export function useGetEncryptedFiles() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<EncryptedFile[]>({
    queryKey: ['encryptedFiles'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getEncryptedFiles();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetVaultStatus() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<{
    files: EncryptedFile[];
    keyShares: KeyShare[];
    threshold: bigint;
    releaseTime: bigint;
  }>({
    queryKey: ['vaultStatus'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getVaultStatus();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useAddKeyShare() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ vaultOwner, share, zkp }: { vaultOwner: string; share: string; zkp: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addKeyShare(Principal.fromText(vaultOwner), share, zkp);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vaultStatus'] });
      queryClient.invalidateQueries({ queryKey: ['guardianKeyShares'] });
      toast.success('Key share added successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to add key share: ${error.message}`);
    },
  });
}

export function useGetGuardianKeyShares() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Array<[Principal, KeyShare]>>({
    queryKey: ['guardianKeyShares'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getGuardianKeyShares();
    },
    enabled: !!actor && !actorFetching,
  });
}
