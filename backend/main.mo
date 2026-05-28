import AccessControl "authorization/access-control";
import Principal "mo:base/Principal";
import OrderedMap "mo:base/OrderedMap";
import Time "mo:base/Time";
import Debug "mo:base/Debug";
import Array "mo:base/Array";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import Text "mo:base/Text";
import Migration "migration";

(with migration = Migration.run)
actor DeadMansSwitch {
  let accessControlState = AccessControl.initState();
  let storage = Storage.new();
  include MixinStorage(storage);

  transient let principalMap = OrderedMap.Make<Principal>(Principal.compare);
  transient let textMap = OrderedMap.Make<Text>(Text.compare);

  type UserProfile = {
    name : Text;
    lastCheckIn : Time.Time;
    checkInInterval : Nat; // in nanoseconds
    duressMode : Bool;
  };

  type EncryptedFile = {
    id : Text;
    name : Text;
    content : Storage.ExternalBlob;
    uploadTime : Time.Time;
    recipients : [Principal];
  };

  type KeyShare = {
    guardian : Principal;
    share : Text;
    zkp : Text;
    validated : Bool;
  };

  type Vault = {
    files : OrderedMap.Map<Text, EncryptedFile>;
    keyShares : OrderedMap.Map<Principal, KeyShare>;
    threshold : Nat;
    releaseTime : Time.Time;
  };

  var userProfiles = principalMap.empty<UserProfile>();
  var userVaults = principalMap.empty<Vault>();
  var systemGuardians = principalMap.empty<Bool>(); // Track system-assigned guardians

  public shared ({ caller }) func initializeAccessControl() : async () {
    AccessControl.initialize(accessControlState, caller);
  };

  public query ({ caller }) func getCallerUserRole() : async AccessControl.UserRole {
    AccessControl.getUserRole(accessControlState, caller);
  };

  public shared ({ caller }) func assignCallerUserRole(user : Principal, role : AccessControl.UserRole) : async () {
    AccessControl.assignRole(accessControlState, caller, user, role);
  };

  public query ({ caller }) func isCallerAdmin() : async Bool {
    AccessControl.isAdmin(accessControlState, caller);
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can view profiles");
    };
    principalMap.get(userProfiles, caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Debug.trap("Unauthorized: Can only view your own profile or must be admin");
    };
    principalMap.get(userProfiles, user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles := principalMap.put(userProfiles, caller, profile);
  };

  public shared ({ caller }) func checkIn() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can check in");
    };

    switch (principalMap.get(userProfiles, caller)) {
      case (null) { Debug.trap("User profile not found") };
      case (?profile) {
        let updatedProfile = {
          name = profile.name;
          lastCheckIn = Time.now();
          checkInInterval = profile.checkInInterval;
          duressMode = false;
        };
        userProfiles := principalMap.put(userProfiles, caller, updatedProfile);
      };
    };
  };

  public shared ({ caller }) func activateDuressMode() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can activate duress mode");
    };

    switch (principalMap.get(userProfiles, caller)) {
      case (null) { Debug.trap("User profile not found") };
      case (?profile) {
        let updatedProfile = {
          name = profile.name;
          lastCheckIn = Time.now();
          checkInInterval = profile.checkInInterval;
          duressMode = true;
        };
        userProfiles := principalMap.put(userProfiles, caller, updatedProfile);
      };
    };
  };

  public shared ({ caller }) func uploadEncryptedFile(id : Text, name : Text, content : Storage.ExternalBlob, recipients : [Principal]) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can upload files");
    };

    // Validate recipients: cannot share with self or anonymous
    for (recipient in recipients.vals()) {
      if (recipient == caller) {
        Debug.trap("Invalid recipient: Cannot share file with yourself");
      };
      if (Principal.isAnonymous(recipient)) {
        Debug.trap("Invalid recipient: Cannot share with anonymous principal");
      };
      // Verify recipient is a registered user
      if (not (AccessControl.hasPermission(accessControlState, recipient, #user))) {
        Debug.trap("Invalid recipient: Recipient must be a registered user");
      };
    };

    let file : EncryptedFile = {
      id;
      name;
      content;
      uploadTime = Time.now();
      recipients;
    };

    switch (principalMap.get(userVaults, caller)) {
      case (null) {
        let files = textMap.put(textMap.empty<EncryptedFile>(), id, file);
        let vault : Vault = {
          files;
          keyShares = principalMap.empty<KeyShare>();
          threshold = 3;
          releaseTime = 0;
        };
        userVaults := principalMap.put(userVaults, caller, vault);
      };
      case (?vault) {
        let updatedFiles = textMap.put(vault.files, id, file);
        let updatedVault = {
          files = updatedFiles;
          keyShares = vault.keyShares;
          threshold = vault.threshold;
          releaseTime = vault.releaseTime;
        };
        userVaults := principalMap.put(userVaults, caller, updatedVault);
      };
    };
  };

  private func isRecipientOfFile(caller : Principal, file : EncryptedFile) : Bool {
    Array.find<Principal>(file.recipients, func(p) { p == caller }) != null;
  };

  private func canAccessVault(caller : Principal, vaultOwner : Principal) : Bool {
    caller == vaultOwner or AccessControl.isAdmin(accessControlState, caller);
  };

  public query ({ caller }) func getEncryptedFiles() : async [EncryptedFile] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can view files");
    };

    var accessibleFiles : [EncryptedFile] = [];

    // Get files from caller's own vault
    switch (principalMap.get(userVaults, caller)) {
      case (?vault) {
        for ((_, file) in textMap.entries(vault.files)) {
          accessibleFiles := Array.append(accessibleFiles, [file]);
        };
      };
      case (null) {};
    };

    // Get files shared with caller from other vaults
    for ((owner, vault) in principalMap.entries(userVaults)) {
      if (owner != caller) {
        for ((_, file) in textMap.entries(vault.files)) {
          if (isRecipientOfFile(caller, file)) {
            accessibleFiles := Array.append(accessibleFiles, [file]);
          };
        };
      };
    };

    accessibleFiles;
  };

  // Admin function to assign system guardians
  public shared ({ caller }) func assignSystemGuardian(guardian : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Debug.trap("Unauthorized: Only admins can assign system guardians");
    };

    if (not (AccessControl.hasPermission(accessControlState, guardian, #user))) {
      Debug.trap("Invalid guardian: Must be a registered user");
    };

    systemGuardians := principalMap.put(systemGuardians, guardian, true);
  };

  // Admin function to remove system guardians
  public shared ({ caller }) func removeSystemGuardian(guardian : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Debug.trap("Unauthorized: Only admins can remove system guardians");
    };

    systemGuardians := principalMap.delete(systemGuardians, guardian);
  };

  private func isSystemGuardian(principal : Principal) : Bool {
    switch (principalMap.get(systemGuardians, principal)) {
      case (?true) { true };
      case (_) { false };
    };
  };

  public shared ({ caller }) func addKeyShare(vaultOwner : Principal, share : Text, zkp : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can add key shares");
    };

    // Only system-assigned guardians can add key shares
    if (not isSystemGuardian(caller)) {
      Debug.trap("Unauthorized: Only system-assigned guardians can add key shares");
    };

    // Verify vault owner exists and is a user
    if (not (AccessControl.hasPermission(accessControlState, vaultOwner, #user))) {
      Debug.trap("Invalid vault owner: Must be a registered user");
    };

    // Simulated ZKP validation - in production, this would use real cryptographic verification
    let isValidZKP = zkp.size() > 0;

    let keyShare : KeyShare = {
      guardian = caller;
      share;
      zkp;
      validated = isValidZKP;
    };

    switch (principalMap.get(userVaults, vaultOwner)) {
      case (null) { Debug.trap("Vault not found") };
      case (?vault) {
        let updatedKeyShares = principalMap.put(vault.keyShares, caller, keyShare);
        let updatedVault = {
          files = vault.files;
          keyShares = updatedKeyShares;
          threshold = vault.threshold;
          releaseTime = vault.releaseTime;
        };
        userVaults := principalMap.put(userVaults, vaultOwner, updatedVault);
      };
    };
  };

  public shared ({ caller }) func validateKeyShare(vaultOwner : Principal, guardian : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Debug.trap("Unauthorized: Only admins can manually validate key shares");
    };

    switch (principalMap.get(userVaults, vaultOwner)) {
      case (null) { Debug.trap("Vault not found") };
      case (?vault) {
        switch (principalMap.get(vault.keyShares, guardian)) {
          case (null) { Debug.trap("Key share not found") };
          case (?keyShare) {
            let updatedKeyShare = {
              guardian = keyShare.guardian;
              share = keyShare.share;
              zkp = keyShare.zkp;
              validated = true;
            };
            let updatedKeyShares = principalMap.put(vault.keyShares, guardian, updatedKeyShare);
            let updatedVault = {
              files = vault.files;
              keyShares = updatedKeyShares;
              threshold = vault.threshold;
              releaseTime = vault.releaseTime;
            };
            userVaults := principalMap.put(userVaults, vaultOwner, updatedVault);
          };
        };
      };
    };
  };

  public query ({ caller }) func getVaultStatus() : async {
    files : [EncryptedFile];
    keyShares : [KeyShare];
    threshold : Nat;
    releaseTime : Time.Time;
  } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can view vault status");
    };

    switch (principalMap.get(userVaults, caller)) {
      case (null) {
        {
          files = [];
          keyShares = [];
          threshold = 0;
          releaseTime = 0;
        };
      };
      case (?vault) {
        var filesArray : [EncryptedFile] = [];
        for ((_, file) in textMap.entries(vault.files)) {
          filesArray := Array.append(filesArray, [file]);
        };

        var keySharesArray : [KeyShare] = [];
        for ((_, keyShare) in principalMap.entries(vault.keyShares)) {
          keySharesArray := Array.append(keySharesArray, [keyShare]);
        };

        {
          files = filesArray;
          keyShares = keySharesArray;
          threshold = vault.threshold;
          releaseTime = vault.releaseTime;
        };
      };
    };
  };

  // Query function for guardians to see vaults they are assigned to
  public query ({ caller }) func getGuardianKeyShares() : async [(Principal, KeyShare)] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can view guardian key shares");
    };

    // Only system guardians can view their assigned key shares
    if (not isSystemGuardian(caller)) {
      Debug.trap("Unauthorized: Only system-assigned guardians can view key shares");
    };

    var allShares : [(Principal, KeyShare)] = [];
    for ((vaultOwner, vault) in principalMap.entries(userVaults)) {
      switch (principalMap.get(vault.keyShares, caller)) {
        case (?keyShare) {
          allShares := Array.append(allShares, [(vaultOwner, keyShare)]);
        };
        case (null) {};
      };
    };
    allShares;
  };

  // Admin query to view all system guardians
  public query ({ caller }) func getSystemGuardians() : async [Principal] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Debug.trap("Unauthorized: Only admins can view system guardians");
    };

    var guardians : [Principal] = [];
    for ((guardian, _) in principalMap.entries(systemGuardians)) {
      guardians := Array.append(guardians, [guardian]);
    };
    guardians;
  };

  // Admin function to view any user's vault status
  public query ({ caller }) func getUserVaultStatus(user : Principal) : async {
    files : [EncryptedFile];
    keyShares : [KeyShare];
    threshold : Nat;
    releaseTime : Time.Time;
  } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Debug.trap("Unauthorized: Only admins can view other users' vault status");
    };

    switch (principalMap.get(userVaults, user)) {
      case (null) {
        {
          files = [];
          keyShares = [];
          threshold = 0;
          releaseTime = 0;
        };
      };
      case (?vault) {
        var filesArray : [EncryptedFile] = [];
        for ((_, file) in textMap.entries(vault.files)) {
          filesArray := Array.append(filesArray, [file]);
        };

        var keySharesArray : [KeyShare] = [];
        for ((_, keyShare) in principalMap.entries(vault.keyShares)) {
          keySharesArray := Array.append(keySharesArray, [keyShare]);
        };

        {
          files = filesArray;
          keyShares = keySharesArray;
          threshold = vault.threshold;
          releaseTime = vault.releaseTime;
        };
      };
    };
  };
};

