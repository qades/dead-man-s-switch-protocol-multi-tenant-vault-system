import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Shield, CheckCircle, XCircle, Info } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

interface GuardianManagerProps {
  vaultStatus?: {
    files: any[];
    keyShares: Array<{
      guardian: { toString: () => string };
      share: string;
      zkp: string;
      validated: boolean;
    }>;
    threshold: bigint;
    releaseTime: bigint;
  };
}

export default function GuardianManager({ vaultStatus }: GuardianManagerProps) {
  const keyShares = vaultStatus?.keyShares || [];
  const threshold = Number(vaultStatus?.threshold || 0);
  const validatedCount = keyShares.filter((s) => s.validated).length;
  const progressPercentage = threshold > 0 ? (validatedCount / threshold) * 100 : 0;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <img 
              src="/assets/generated/guardian-shield-transparent.dim_64x64.png" 
              alt="Guardian Shield" 
              className="h-10 w-10"
            />
            <div>
              <CardTitle>Implicit Guardian Network</CardTitle>
              <CardDescription>
                System-managed agents ensure secure key recovery without single points of failure
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="rounded-lg border border-border bg-muted/50 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-medium text-foreground">Guardian Validation Status</span>
              <span className="text-sm text-muted-foreground">
                {validatedCount} / {threshold} required
              </span>
            </div>
            <Progress value={progressPercentage} className="h-2" />
          </div>

          {keyShares.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                <Shield className="h-8 w-8 text-muted-foreground" />
              </div>
              <p className="mb-2 text-sm font-medium text-foreground">No guardians assigned yet</p>
              <p className="text-xs text-muted-foreground">
                System guardians will be automatically assigned when you upload files
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {keyShares.map((share, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between rounded-lg border border-border bg-card p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <Shield className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-mono text-xs text-foreground">
                        {share.guardian.toString().slice(0, 20)}...
                      </p>
                      <p className="text-xs text-muted-foreground">System Guardian {index + 1}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {share.validated ? (
                      <>
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <Badge variant="outline" className="border-green-500/50 text-green-500">
                          ZKP Validated
                        </Badge>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4 text-muted-foreground" />
                        <Badge variant="outline">Pending</Badge>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Technical Details Accordion */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Info className="h-4 w-4 text-primary" />
            How Guardian Network Works
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="implicit">
              <AccordionTrigger className="text-sm">What are implicit guardians?</AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground">
                Implicit guardians are system-managed agents automatically assigned to protect your vault. 
                Unlike traditional systems where you manually select trustees, this network operates transparently 
                with randomized trust distribution across multiple nodes to prevent single points of failure. 
                You don't need to manage or configure guardians—the system handles everything automatically 
                while maintaining strong security guarantees through cryptographic protocols.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="threshold">
              <AccordionTrigger className="text-sm">Threshold Cryptography</AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground">
                Your encryption keys are split into multiple shares using Shamir's Secret Sharing. A threshold 
                number of guardians (e.g., 3 out of 5) must cooperate to reconstruct the key. This means no 
                single guardian can access your data, and the system remains secure even if some guardians are 
                compromised or unavailable. The threshold provides both redundancy and security through 
                distributed trust.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="zkp">
              <AccordionTrigger className="text-sm">Zero-Knowledge Proofs (ZKP)</AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground">
                Before participating in key reconstruction, each guardian must provide a zero-knowledge proof 
                demonstrating they possess a valid key share—without revealing the actual share. This cryptographic 
                technique ensures authenticity and prevents malicious actors from participating in the recovery process. 
                ZKPs verify "I have a valid share" without exposing any sensitive information.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="release">
              <AccordionTrigger className="text-sm">Automatic Release Process</AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground">
                If you fail to check in within your configured interval, the system initiates the release protocol. 
                Guardians collaborate to reconstruct your encryption keys using their validated shares. The decrypted 
                content is then released to your designated recipients. Duress mode triggers an alternative release 
                path for emergency situations, providing protection even under coercion.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="vetkeys">
              <AccordionTrigger className="text-sm">VetKeys Integration</AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground">
                The guardian network integrates with vetKeys (verifiably encrypted threshold key derivation) to 
                enable secure key operations without ever reconstructing the master secret in full. Guardians 
                perform partial computations that combine to decrypt your vault, ensuring that no single party—
                including the system itself—can access your plaintext data without proper authorization.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </CardContent>
      </Card>

      {/* ZKP Concept Image */}
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center gap-4 text-center">
            <img 
              src="/assets/generated/zkp-concept.dim_200x200.png" 
              alt="Zero-Knowledge Proof Concept" 
              className="h-32 w-32 rounded-lg"
            />
            <div>
              <h4 className="mb-1 text-sm font-semibold text-foreground">Cryptographic Security</h4>
              <p className="text-xs text-muted-foreground">
                Your vault is protected by state-of-the-art cryptography including vetKeys, threshold key derivation, 
                and zero-knowledge proofs—ensuring maximum security without compromising usability or requiring 
                technical expertise.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
