import Map "mo:core/Map";
import Set "mo:core/Set";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import Int "mo:core/Int";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  type VideoId = Nat64;

  type Timestamp = Int;

  public type UserProfile = {
    username : Text;
    bio : Text;
  };

  public type Video = {
    id : VideoId;
    creator : Principal;
    title : Text;
    description : Text;
    categoryTag : Text;
    videoUrl : Text;
    likeCount : Nat;
    createdAt : Timestamp;
  };

  public type VideoCreate = {
    title : Text;
    description : Text;
    categoryTag : Text;
    videoUrl : Text;
  };

  public type VideoSummary = {
    id : VideoId;
    creator : Principal;
    title : Text;
    description : Text;
    categoryTag : Text;
    videoUrl : Text;
    likeCount : Nat;
    createdAt : Timestamp;
  };

  type PaginatedVideos = {
    videos : [VideoSummary];
    totalCount : Nat;
    nextPageIndex : ?Nat;
  };

  module Video {
    public func summary(video : Video) : VideoSummary {
      {
        id = video.id;
        creator = video.creator;
        title = video.title;
        description = video.description;
        categoryTag = video.categoryTag;
        videoUrl = video.videoUrl;
        likeCount = video.likeCount;
        createdAt = video.createdAt;
      };
    };

    public func compareByCreatedAtDescending(video1 : Video, video2 : Video) : Order.Order {
      Nat.compare(
        video2.createdAt.toNat(),
        video1.createdAt.toNat(),
      );
    };
  };

  let categoryTags : [Text] = [
    "Education",
    "Comedy",
    "Art",
    "Nature",
    "Music",
    "Cooking",
    "Fitness",
    "Travel",
  ];

  public query ({ caller }) func getCategoryTags() : async [Text] {
    categoryTags;
  };

  let users = Map.empty<Principal, UserProfile>();
  let videos = Map.empty<VideoId, Video>();
  let videoLikes = Map.empty<VideoId, Set.Set<Principal>>();
  let savedVideos = Map.empty<Principal, Set.Set<VideoId>>();

  var nextVideoId : VideoId = 1;

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access their profile");
    };
    users.get(caller);
  };

  public query func getUserProfile(user : Principal) : async ?UserProfile {
    users.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    users.add(caller, profile);
  };

  let videoPageSize = 10;

  public shared ({ caller }) func createVideo(video : VideoCreate) : async VideoId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create videos");
    };

    if (video.title.isEmpty() or video.videoUrl.isEmpty()) {
      Runtime.trap("Video title and URL are required");
    };

    let videoId = nextVideoId;
    nextVideoId += 1;
    let newVideo : Video = {
      id = videoId;
      creator = caller;
      title = video.title;
      description = video.description;
      categoryTag = video.categoryTag;
      videoUrl = video.videoUrl;
      likeCount = 0;
      createdAt = Time.now();
    };

    videos.add(videoId, newVideo);
    videoLikes.add(videoId, Set.empty<Principal>());
    videoId;
  };

  public query func getVideos(pageIndex : Nat) : async PaginatedVideos {
    let totalCount = videos.size();
    let start = pageIndex * videoPageSize;
    if (start >= totalCount) {
      return {
        videos = [];
        totalCount;
        nextPageIndex = null;
      };
    };

    let sorted = videos.values().toArray().sort(Video.compareByCreatedAtDescending);

    let paginatedVideos = sorted.sliceToArray(start, Nat.min(start + videoPageSize, totalCount));
    let paginatedSummaries = paginatedVideos.map(
      func(video) { Video.summary(video) }
    );

    let nextPage = if (start + videoPageSize >= totalCount) { null } else {
      ?(pageIndex + 1);
    };

    {
      videos = paginatedSummaries;
      totalCount;
      nextPageIndex = nextPage;
    };
  };

  public query func getVideosByCategory(category : Text, pageIndex : Nat) : async PaginatedVideos {
    let filtered = videos.filter(
      func(_, v) {
        v.categoryTag == category;
      }
    );
    let totalCount = filtered.size();
    let start = pageIndex * videoPageSize;
    if (start >= totalCount) {
      return {
        videos = [];
        totalCount;
        nextPageIndex = null;
      };
    };

    let sorted = filtered.values().toArray().sort(Video.compareByCreatedAtDescending);

    let paginatedVideos = sorted.sliceToArray(start, Nat.min(start + videoPageSize, totalCount));
    let paginatedSummaries = paginatedVideos.map(
      func(video) { Video.summary(video) }
    );

    let nextPage = if (start + videoPageSize >= totalCount) { null } else {
      ?(pageIndex + 1);
    };

    {
      videos = paginatedSummaries;
      totalCount;
      nextPageIndex = nextPage;
    };
  };

  public query func getVideoById(id : VideoId) : async ?VideoSummary {
    switch (videos.get(id)) {
      case (null) { null };
      case (?video) { ?Video.summary(video) };
    };
  };

  public query func getVideosByUser(creator : Principal) : async [VideoSummary] {
    let filtered = videos.filter(
      func(_, v) {
        v.creator == creator;
      }
    );
    filtered.values().toArray().map(
      func(video) { Video.summary(video) }
    );
  };

  public shared ({ caller }) func toggleLike(videoId : VideoId) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can like videos");
    };

    switch (videos.get(videoId)) {
      case (null) {
        Runtime.trap("The video does not exist");
      };
      case (?video) {
        let existingLikes = switch (videoLikes.get(videoId)) {
          case (null) { Set.empty<Principal>() };
          case (?likes) { likes };
        };

        let isLiked = existingLikes.contains(caller);

        if (isLiked) {
          existingLikes.remove(caller);
        } else {
          existingLikes.add(caller);
        };

        let updatedVideo = {
          video with
          likeCount = existingLikes.size();
        };

        videos.add(videoId, updatedVideo);
        videoLikes.add(videoId, existingLikes);
        not isLiked;
      };
    };
  };

  public shared ({ caller }) func toggleSaveVideo(videoId : VideoId) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save videos");
    };

    switch (videos.get(videoId)) {
      case (null) { Runtime.trap("The video does not exist") };
      case (?_) {
        let currentSaved = switch (savedVideos.get(caller)) {
          case (null) { Set.empty<VideoId>() };
          case (?saved) { saved };
        };

        let isSaved = currentSaved.contains(videoId);
        if (isSaved) {
          currentSaved.remove(videoId);
        } else {
          currentSaved.add(videoId);
        };
        savedVideos.add(caller, currentSaved);
        not isSaved;
      };
    };
  };

  public query ({ caller }) func getUserSavedVideoIds() : async [VideoId] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access saved videos");
    };

    switch (savedVideos.get(caller)) {
      case (null) { [] };
      case (?saved) { saved.toArray() };
    };
  };

  public shared ({ caller }) func deleteVideo(videoId : VideoId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete videos");
    };

    switch (videos.get(videoId)) {
      case (null) { Runtime.trap("The video does not exist") };
      case (?video) {
        if (video.creator != caller) {
          Runtime.trap("Only the creator can delete their video");
        };

        videos.remove(videoId);
        videoLikes.remove(videoId);

        for ((user, saved) in savedVideos.entries()) {
          if (saved.contains(videoId)) {
            saved.remove(videoId);
            savedVideos.add(user, saved);
          };
        };
      };
    };
  };
};
