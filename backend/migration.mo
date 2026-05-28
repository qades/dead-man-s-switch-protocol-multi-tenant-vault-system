import OrderedMap "mo:base/OrderedMap";
import Principal "mo:base/Principal";
import Text "mo:base/Text";
import Storage "blob-storage/Storage";
import Time "mo:base/Time";

module {
  type OldUserProfile = {
    name : Text;
    lastCheckIn : Time.Time;
    checkInInterval : Nat;
    duressMode : Bool;
  };

  type OldEncryptedFile = {
    id : Text;
    name : Text;
    content : Storage.ExternalBlob;
    uploadTime : Time.Time;
    recipients : [Principal];
  };

  type OldKeyShare = {
    guardian : Principal;
    share : Text;
    zkp : Text;
    validated : Bool;
  };

  type OldVault = {
    files : OrderedMap.Map<Text, OldEncryptedFile>;
    keyShares : OrderedMap.Map<Principal, OldKeyShare>;
    threshold : Nat;
    releaseTime : Time.Time;
  };

  type OldActor = {
    userProfiles : OrderedMap.Map<Principal, OldUserProfile>;
    userVaults : OrderedMap.Map<Principal, OldVault>;
    systemGuardians : OrderedMap.Map<Principal, Bool>;
  };

  type NewUserProfile = {
    name : Text;
    lastCheckIn : Time.Time;
    checkInInterval : Nat;
    duressMode : Bool;
  };

  type NewEncryptedFile = {
    id : Text;
    name : Text;
    content : Storage.ExternalBlob;
    uploadTime : Time.Time;
    recipients : [Principal];
  };

  type NewKeyShare = {
    guardian : Principal;
    share : Text;
    zkp : Text;
    validated : Bool;
  };

  type NewVault = {
    files : OrderedMap.Map<Text, NewEncryptedFile>;
    keyShares : OrderedMap.Map<Principal, NewKeyShare>;
    threshold : Nat;
    releaseTime : Time.Time;
  };

  type NewActor = {
    userProfiles : OrderedMap.Map<Principal, NewUserProfile>;
    userVaults : OrderedMap.Map<Principal, NewVault>;
    systemGuardians : OrderedMap.Map<Principal, Bool>;
  };

  public func run(old : OldActor) : NewActor {
    let principalMap = OrderedMap.Make<Principal>(Principal.compare);
    let textMap = OrderedMap.Make<Text>(Text.compare);

    let userProfiles = principalMap.map<OldUserProfile, NewUserProfile>(
      old.userProfiles,
      func(_principal, oldProfile) {
        {
          name = oldProfile.name;
          lastCheckIn = oldProfile.lastCheckIn;
          checkInInterval = oldProfile.checkInInterval;
          duressMode = oldProfile.duressMode;
        };
      },
    );

    let userVaults = principalMap.map<OldVault, NewVault>(
      old.userVaults,
      func(_principal, oldVault) {
        let files = textMap.map<OldEncryptedFile, NewEncryptedFile>(
          oldVault.files,
          func(_id, oldFile) {
            {
              id = oldFile.id;
              name = oldFile.name;
              content = oldFile.content;
              uploadTime = oldFile.uploadTime;
              recipients = oldFile.recipients;
            };
          },
        );

        let keyShares = principalMap.map<OldKeyShare, NewKeyShare>(
          oldVault.keyShares,
          func(_guardian, oldKeyShare) {
            {
              guardian = oldKeyShare.guardian;
              share = oldKeyShare.share;
              zkp = oldKeyShare.zkp;
              validated = oldKeyShare.validated;
            };
          },
        );

        {
          files;
          keyShares;
          threshold = oldVault.threshold;
          releaseTime = oldVault.releaseTime;
        };
      },
    );

    let systemGuardians = old.systemGuardians;

    {
      userProfiles;
      userVaults;
      systemGuardians;
    };
  };
};
