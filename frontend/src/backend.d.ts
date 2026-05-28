import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type Time = bigint;
export interface EncryptedFile {
    id: string;
    content: ExternalBlob;
    name: string;
    recipients: Array<Principal>;
    uploadTime: Time;
}
export interface KeyShare {
    zkp: string;
    validated: boolean;
    share: string;
    guardian: Principal;
}
export interface UserProfile {
    name: string;
    lastCheckIn: Time;
    duressMode: boolean;
    checkInInterval: bigint;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    activateDuressMode(): Promise<void>;
    addKeyShare(vaultOwner: Principal, share: string, zkp: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    assignSystemGuardian(guardian: Principal): Promise<void>;
    checkIn(): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getEncryptedFiles(): Promise<Array<EncryptedFile>>;
    getGuardianKeyShares(): Promise<Array<[Principal, KeyShare]>>;
    getSystemGuardians(): Promise<Array<Principal>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getUserVaultStatus(user: Principal): Promise<{
        files: Array<EncryptedFile>;
        threshold: bigint;
        keyShares: Array<KeyShare>;
        releaseTime: Time;
    }>;
    getVaultStatus(): Promise<{
        files: Array<EncryptedFile>;
        threshold: bigint;
        keyShares: Array<KeyShare>;
        releaseTime: Time;
    }>;
    initializeAccessControl(): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    removeSystemGuardian(guardian: Principal): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    uploadEncryptedFile(id: string, name: string, content: ExternalBlob, recipients: Array<Principal>): Promise<void>;
    validateKeyShare(vaultOwner: Principal, guardian: Principal): Promise<void>;
}