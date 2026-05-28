# Dead Man's Switch Protocol - Multi Tenant Vault System

A decentralized application that provides secure, isolated data storage with time-based release mechanisms using vetKeys threshold cryptography and zero-knowledge proofs in a multi-tenant architecture.

## Authentication
- Users authenticate using Internet Identity
- Each authenticated user gets a completely isolated vault namespace within the shared canister
- Strong memory isolation prevents cross-tenant access to keys, files, or guardian data

## Multi-Tenant Architecture
- Single canister instance serves multiple users with complete data isolation
- Each user has their own encrypted file namespace and vault configuration
- Backend enforces strict tenant boundaries for all operations
- User data, keys, and metadata are segregated by authenticated principal
- Tenant sandboxing ensures vault and guardian relationships remain isolated while sharing canister infrastructure

## VetKeys Integration
- All encryption/decryption operations use vetKeys for verifiably encrypted threshold key derivation (vetKD)
- Files are encrypted client-side using vetKeys before upload with visual encryption indicators
- Each file is associated with vetKeys public key identifiers rather than raw encryption material
- Decryption only occurs in the user's browser using derived vetKeys for designated recipients
- Backend stores only encrypted blobs and metadata, never plaintext content

## Encrypted Data Vault
- Users can upload and store encrypted files (text documents, vault keys, or other sensitive data)
- Files are vetKey-encrypted client-side before storage using blob storage pipeline with visual feedback
- All encrypted data is stored in the backend with complete tenant isolation
- Users can view and manage their stored encrypted files through the dashboard
- Files can be securely shared with designated recipients selected by the uploader
- Upload interface shows encryption status and confirms local encryption before transmission

## Implicit Guardian Network
- Guardians are auto-assigned system agents responsible for rekeying and content reconstruction
- System-managed guardians are automatically assigned per tenant with balanced key share distribution
- Users have no direct control over guardian setup or selection
- System maintains sufficient redundancy and randomized trust distribution across multiple nodes
- Guardians handle threshold key reconstruction after timeouts or duress activations
- Backend manages guardian assignments and ensures proper distribution across tenants

## Zero-Knowledge Proof Validation
- Guardian agents provide zero-knowledge proofs during vault unlock processes
- Proofs verify possession of valid key shares without revealing actual key parts
- Backend validates ZKP submissions and tracks guardian participation status
- Simulated ZKP primitives integrated with vetKeys system

## Time-Based Release System
- Users configure check-in periods (daily, weekly, or custom intervals)
- Backend tracks last check-in timestamp for each user with tenant isolation
- Automated countdown begins if user fails to check in within configured period
- System initiates vetKey reconstruction and vault release process after countdown expires

## Duress Mode
- Silent distress option available during check-in process
- Duress activation triggers alternative release path through guardian network
- Backend tracks duress signals and executes appropriate response protocols per tenant

## User Interface

### Landing Page
- Trustworthy design with security-focused hues and professional typography
- Plain language messaging for non-technical users emphasizing trust, privacy, and zero-knowledge security
- Clear value proposition: "This vault protects your secrets—automatically releases only if you don't check in"
- Visual flow diagram showing "You upload → It's encrypted with vetKeys → Shared securely"
- Uses hero-landing, vault-icon-transparent, and other provided imagery assets

### Onboarding Flow
- Step-by-step guided setup process with novice-friendly language
- Simple explanations of vault functionality avoiding technical jargon
- Clear instructions for initial file upload and check-in configuration
- Links to deeper technical details for interested users

### How It Works Section
- Expandable section explaining underlying cryptography in accessible terms
- Covers vetKeys, threshold cryptography, ZKPs, and duress mode
- Technical details available through "Learn more" links

### For the Curious Section
- Expandable advanced section detailing zero-knowledge proofs, threshold cryptography, and implicit guardians
- Technical deep-dive for users wanting comprehensive understanding
- Uses zkp-concept and other technical imagery

### Dashboard
- Display current user status and last check-in time
- Show countdown timer to next required check-in
- File upload interface with visual encryption indicators showing local encryption status
- Management interface for encrypted vault contents with sharing controls
- Shared file management showing designated recipients
- Guardian network status (read-only view of system-assigned guardians)

### Check-in System
- Regular check-in prompts with duress detection
- Notifications for upcoming check-in deadlines
- Secure authentication flow for check-in validation

## Backend Data Storage
- User profiles with authentication data and vault configurations (tenant-isolated)
- Encrypted blob storage with vetKeys public key identifiers and metadata
- Guardian assignments and key share distribution records with tenant balancing
- Check-in timestamps and countdown timers per user
- ZKP validation records and guardian status tracking
- Duress mode configurations and trigger history
- File sharing permissions and recipient associations
- Strict tenant isolation for all stored data with sandboxed vault relationships

## Technical Implementation
- VetKeys integration for all cryptographic operations with client-side encryption
- Multi-tenant data isolation with principal-based access control and sandboxed relationships
- Simulated cryptographic primitives for ZKP and threshold operations
- OrderedMap data structures for efficient user and share management
- Time-based triggers for automated release processes
- Secure encrypted blob storage and retrieval with sharing capabilities
- Visual encryption feedback during file upload process
- Guardian network orchestration with automatic tenant-balanced assignment
