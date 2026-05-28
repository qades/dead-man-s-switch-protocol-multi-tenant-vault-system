import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Shield, Lock, Clock, Loader2, ChevronDown, Key, FileCheck, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Card, CardContent } from '@/components/ui/card';

export default function LoginPage() {
  const { login, isLoggingIn } = useInternetIdentity();
  const [howItWorksOpen, setHowItWorksOpen] = useState(false);
  const [forCuriousOpen, setForCuriousOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-12">
        <div className="mx-auto max-w-5xl">
          {/* Header */}
          <div className="mb-12 text-center">
            <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-primary/20 to-primary/5 shadow-lg">
              <img 
                src="/assets/generated/vault-icon-transparent.dim_64x64.png" 
                alt="Vault Icon" 
                className="h-16 w-16"
              />
            </div>
            <h1 className="mb-4 text-5xl font-bold text-foreground">
              Your Secrets, Protected
            </h1>
            <p className="mx-auto max-w-2xl text-xl text-muted-foreground">
              Zero-knowledge vault that automatically releases your secrets only if you don't check in
            </p>
          </div>

          {/* Hero Image */}
          <div className="mb-12 overflow-hidden rounded-2xl border border-border shadow-2xl">
            <img 
              src="/assets/generated/hero-landing.dim_800x400.png" 
              alt="Dead Man's Switch Hero" 
              className="h-auto w-full"
            />
          </div>

          {/* Visual Flow Diagram */}
          <div className="mb-12">
            <h2 className="mb-6 text-center text-2xl font-bold text-foreground">How Your Data Stays Private</h2>
            <div className="flex flex-col items-center gap-4">
              <Card className="w-full border-primary/20 bg-card/80 backdrop-blur-sm md:max-w-sm">
                <CardContent className="flex flex-col items-center gap-3 pt-6 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5">
                    <Lock className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground">You Upload</h3>
                  <p className="text-sm text-muted-foreground">
                    Files are encrypted in your browser using vetKeys before leaving your device
                  </p>
                </CardContent>
              </Card>

              <ArrowRight className="h-8 w-8 rotate-90 text-primary md:rotate-0" />

              <Card className="w-full border-primary/20 bg-card/80 backdrop-blur-sm md:max-w-sm">
                <CardContent className="flex flex-col items-center gap-3 pt-6 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5">
                    <Key className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground">It's Encrypted with vetKeys</h3>
                  <p className="text-sm text-muted-foreground">
                    Threshold cryptography splits keys across guardian network
                  </p>
                </CardContent>
              </Card>

              <ArrowRight className="h-8 w-8 rotate-90 text-primary md:rotate-0" />

              <Card className="w-full border-primary/20 bg-card/80 backdrop-blur-sm md:max-w-sm">
                <CardContent className="flex flex-col items-center gap-3 pt-6 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5">
                    <FileCheck className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground">Shared Securely</h3>
                  <p className="text-sm text-muted-foreground">
                    Only designated recipients can decrypt with zero-knowledge proofs
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Login Card */}
          <div className="mx-auto mb-12 max-w-md rounded-2xl border border-border bg-card/80 p-8 shadow-xl backdrop-blur-sm">
            <h2 className="mb-2 text-center text-2xl font-bold text-foreground">Get Started</h2>
            <p className="mb-6 text-center text-sm text-muted-foreground">
              Secure, private login with Internet Identity
            </p>
            <Button onClick={login} disabled={isLoggingIn} className="w-full" size="lg">
              {isLoggingIn ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Connecting...
                </>
              ) : (
                <>
                  <Lock className="mr-2 h-5 w-5" />
                  Login Securely
                </>
              )}
            </Button>
            <p className="mt-4 text-center text-xs text-muted-foreground">
              No passwords. No tracking. Complete privacy.
            </p>
          </div>

          {/* Features Grid */}
          <div className="mb-12 grid gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-border bg-card/50 p-6 text-center backdrop-blur-sm">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5">
                <Lock className="h-8 w-8 text-primary" />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-foreground">Client-Side Encryption</h3>
              <p className="text-sm text-muted-foreground">
                Your files are encrypted locally with vetKeys before upload. The server never sees your plaintext data.
              </p>
            </div>

            <div className="rounded-xl border border-border bg-card/50 p-6 text-center backdrop-blur-sm">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5">
                <Clock className="h-8 w-8 text-primary" />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-foreground">Time-Based Release</h3>
              <p className="text-sm text-muted-foreground">
                If you don't check in on time, your vault automatically releases to trusted recipients through guardian consensus.
              </p>
            </div>

            <div className="rounded-xl border border-border bg-card/50 p-6 text-center backdrop-blur-sm">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5">
                <img 
                  src="/assets/generated/guardian-shield-transparent.dim_64x64.png" 
                  alt="Guardian Shield" 
                  className="h-8 w-8"
                />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-foreground">Implicit Guardian Network</h3>
              <p className="text-sm text-muted-foreground">
                System-managed guardians with threshold cryptography ensure secure key recovery without single points of failure.
              </p>
            </div>
          </div>

          {/* How It Works Section */}
          <Collapsible open={howItWorksOpen} onOpenChange={setHowItWorksOpen} className="mb-6">
            <div className="rounded-2xl border border-border bg-card/50 backdrop-blur-sm">
              <CollapsibleTrigger className="flex w-full items-center justify-between p-6 text-left transition-colors hover:bg-accent/50">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <Shield className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">How It Works</h3>
                    <p className="text-sm text-muted-foreground">Simple explanation of the technology</p>
                  </div>
                </div>
                <ChevronDown className={`h-5 w-5 text-muted-foreground transition-transform ${howItWorksOpen ? 'rotate-180' : ''}`} />
              </CollapsibleTrigger>
              
              <CollapsibleContent>
                <div className="space-y-6 border-t border-border p-6">
                  <div>
                    <h4 className="mb-2 font-semibold text-foreground">VetKeys Encryption</h4>
                    <p className="text-sm text-muted-foreground">
                      Your files are encrypted using <strong>vetKeys</strong> (verifiably encrypted threshold key derivation) 
                      directly in your browser. The encryption happens before any data leaves your device, ensuring 
                      complete privacy. Only you and designated recipients can decrypt the content.
                    </p>
                  </div>

                  <div>
                    <h4 className="mb-2 font-semibold text-foreground">Threshold Cryptography</h4>
                    <p className="text-sm text-muted-foreground">
                      Your encryption keys are split into multiple shares using <strong>Shamir's Secret Sharing</strong>. 
                      These shares are distributed across an implicit guardian network—system agents that work together 
                      to reconstruct keys when needed. No single guardian can access your data alone.
                    </p>
                  </div>

                  <div>
                    <h4 className="mb-2 font-semibold text-foreground">Zero-Knowledge Proofs</h4>
                    <p className="text-sm text-muted-foreground">
                      Guardians prove they possess valid key shares using <strong>zero-knowledge proofs</strong>—
                      cryptographic techniques that verify authenticity without revealing the actual key material. 
                      This ensures security even if some guardians are compromised.
                    </p>
                  </div>

                  <div>
                    <h4 className="mb-2 font-semibold text-foreground">Duress Mode</h4>
                    <p className="text-sm text-muted-foreground">
                      If you're under threat, activate <strong>duress mode</strong> during check-in. This silently 
                      triggers an alternative release protocol, protecting you while appearing to comply with coercion.
                    </p>
                  </div>

                  <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
                    <p className="text-xs text-muted-foreground">
                      <strong className="text-foreground">Multi-Tenant Isolation:</strong> Each user has a completely 
                      isolated vault namespace. Strong memory boundaries prevent any cross-access between users, 
                      ensuring your data remains private even in a shared system.
                    </p>
                  </div>
                </div>
              </CollapsibleContent>
            </div>
          </Collapsible>

          {/* For the Curious Section */}
          <Collapsible open={forCuriousOpen} onOpenChange={setForCuriousOpen}>
            <div className="rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 to-primary/5 backdrop-blur-sm">
              <CollapsibleTrigger className="flex w-full items-center justify-between p-6 text-left transition-colors hover:bg-primary/10">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/20">
                    <img 
                      src="/assets/generated/zkp-concept.dim_200x200.png" 
                      alt="ZKP Concept" 
                      className="h-6 w-6"
                    />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">For the Curious</h3>
                    <p className="text-sm text-muted-foreground">Deep dive into the cryptographic foundations</p>
                  </div>
                </div>
                <ChevronDown className={`h-5 w-5 text-muted-foreground transition-transform ${forCuriousOpen ? 'rotate-180' : ''}`} />
              </CollapsibleTrigger>
              
              <CollapsibleContent>
                <div className="space-y-6 border-t border-primary/20 p-6">
                  <div className="flex flex-col items-center gap-4 text-center">
                    <img 
                      src="/assets/generated/zkp-concept.dim_200x200.png" 
                      alt="Zero-Knowledge Proof Concept" 
                      className="h-32 w-32 rounded-lg"
                    />
                  </div>

                  <div>
                    <h4 className="mb-2 font-semibold text-foreground">VetKeys: Verifiably Encrypted Threshold Key Derivation</h4>
                    <p className="text-sm text-muted-foreground">
                      VetKeys (vetKD) is a cryptographic protocol that enables threshold key derivation with verifiable encryption. 
                      Unlike traditional encryption where a single key protects your data, vetKeys distributes trust across multiple 
                      parties. The system derives encryption keys deterministically from a master secret that's never reconstructed 
                      in full—instead, partial computations from multiple guardians combine to perform cryptographic operations 
                      without exposing the underlying key material.
                    </p>
                  </div>

                  <div>
                    <h4 className="mb-2 font-semibold text-foreground">Threshold Cryptography & Shamir's Secret Sharing</h4>
                    <p className="text-sm text-muted-foreground">
                      Your encryption keys are split using <strong>Shamir's Secret Sharing</strong>, a cryptographic algorithm 
                      that divides a secret into <em>n</em> shares where any <em>t</em> shares can reconstruct the original 
                      (t-of-n threshold). For example, with a 3-of-5 threshold, any 3 guardians can collaborate to decrypt your 
                      vault, but 2 or fewer cannot. This provides both redundancy (system works even if guardians are unavailable) 
                      and security (no single guardian or small coalition can compromise your data).
                    </p>
                  </div>

                  <div>
                    <h4 className="mb-2 font-semibold text-foreground">Zero-Knowledge Proofs (ZKPs)</h4>
                    <p className="text-sm text-muted-foreground">
                      Before participating in key reconstruction, each guardian must provide a <strong>zero-knowledge proof</strong> 
                      demonstrating possession of a valid key share. ZKPs are cryptographic protocols where a prover convinces a 
                      verifier that a statement is true without revealing any information beyond the statement's validity. In this 
                      system, guardians prove "I have a valid share for vault X" without exposing the share itself. This prevents 
                      malicious actors from participating even if they compromise the communication channel.
                    </p>
                  </div>

                  <div>
                    <h4 className="mb-2 font-semibold text-foreground">Implicit Guardian Network Architecture</h4>
                    <p className="text-sm text-muted-foreground">
                      Unlike traditional dead man's switches where you manually select trustees, this system uses an 
                      <strong> implicit guardian network</strong>—system-managed agents automatically assigned per tenant. 
                      Guardians are distributed across multiple nodes with randomized trust distribution to prevent collusion. 
                      The system maintains sufficient redundancy and automatically rebalances key shares across the network. 
                      This architecture eliminates the social burden of asking friends/family to be trustees while providing 
                      stronger security guarantees through cryptographic protocols rather than social trust.
                    </p>
                  </div>

                  <div>
                    <h4 className="mb-2 font-semibold text-foreground">Multi-Tenant Isolation & Sandboxing</h4>
                    <p className="text-sm text-muted-foreground">
                      The system implements strict <strong>tenant isolation</strong> where each user's vault, keys, and guardian 
                      relationships are completely sandboxed. Memory boundaries prevent cross-tenant access at the runtime level. 
                      All operations are scoped to the authenticated principal, and the backend enforces access control on every 
                      query and update. This architecture allows multiple users to share canister infrastructure while maintaining 
                      security guarantees equivalent to dedicated single-tenant deployments.
                    </p>
                  </div>

                  <div>
                    <h4 className="mb-2 font-semibold text-foreground">Automatic Release Protocol</h4>
                    <p className="text-sm text-muted-foreground">
                      When you fail to check in within your configured interval, the system initiates a multi-phase release protocol:
                      (1) Countdown expiration triggers guardian notification, (2) Guardians submit ZKPs proving share possession,
                      (3) Backend validates proofs and coordinates threshold reconstruction, (4) Reconstructed keys decrypt vault 
                      content, (5) Decrypted data is released to designated recipients. Duress mode activates an alternative path 
                      that appears normal but triggers additional security measures or alternative recipient lists.
                    </p>
                  </div>

                  <div className="rounded-lg border border-primary/30 bg-primary/10 p-4">
                    <p className="text-xs text-muted-foreground">
                      <strong className="text-foreground">Built on Internet Computer:</strong> This application runs on the 
                      Internet Computer blockchain, providing decentralized security, tamper-proof execution, and cryptographic 
                      guarantees without traditional servers. The IC's chain-key cryptography enables vetKeys integration and 
                      secure threshold operations at the protocol level.
                    </p>
                  </div>
                </div>
              </CollapsibleContent>
            </div>
          </Collapsible>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-border bg-card/30 py-6">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm text-muted-foreground">
            © 2025. Built with <Heart className="inline h-4 w-4 text-destructive" /> using{' '}
            <a
              href="https://caffeine.ai"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary hover:underline"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

function Heart({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
    </svg>
  );
}
