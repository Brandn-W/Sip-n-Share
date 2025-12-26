import {
  Call,
  DeviceManager,
  LocalVideoStream,
  RemoteParticipant,
  RemoteVideoStream,
  VideoStreamRenderer,
  VideoStreamRendererView,
} from "@azure/communication-calling";
import { createLocalVideoStream } from "./stream";

type CleanupFunction = () => void;

export function subscribeToCall(
  call: Call,
  localVideoStream: LocalVideoStream,
  acsUserId: string,
  onRemoteParticipantAdded: (remoteParticipant: RemoteParticipant) => void,
  setLocalStreamRenderer?: (renderer: VideoStreamRenderer | null) => void
): CleanupFunction {
  const cleanupFunctions: CleanupFunction[] = [];

  try {
    // Track current local video stream (don't shadow the parameter)
    let currentLocalStream = localVideoStream;

    // Subscribe to call state changes
    const stateChangedHandler = async () => {
      if (call.state === "Connected") {
        console.log("Call connected");
      } else if (call.state === "Disconnected") {
        console.log("Call disconnected");
      }
    };
    call.on("stateChanged", stateChangedHandler);
    cleanupFunctions.push(() => call.off("stateChanged", stateChangedHandler));

    // Subscribe to local video started changes
    const localVideoStartedHandler = () => {
      console.log(`isLocalVideoStarted changed: ${call.isLocalVideoStarted}`);
    };
    call.on("isLocalVideoStartedChanged", localVideoStartedHandler);
    cleanupFunctions.push(() => call.off("isLocalVideoStartedChanged", localVideoStartedHandler));

    console.log(`isLocalVideoStarted: ${call.isLocalVideoStarted}`);

    // Handle existing local video streams
    call.localVideoStreams.forEach(async (lvs) => {
      currentLocalStream = lvs;
      const renderer = await displayLocalVideoStream(currentLocalStream);
      if (renderer && setLocalStreamRenderer) {
        setLocalStreamRenderer(renderer);
      }
    });

    // Subscribe to local video stream updates
    const localVideoStreamsUpdatedHandler = async (e: {
      added: LocalVideoStream[];
      removed: LocalVideoStream[];
    }) => {
      for (const lvs of e.added) {
        currentLocalStream = lvs;
        const renderer = await displayLocalVideoStream(currentLocalStream);
        if (renderer && setLocalStreamRenderer) {
          setLocalStreamRenderer(renderer);
        }
      }
      for (const lvs of e.removed) {
        if (setLocalStreamRenderer) {
          setLocalStreamRenderer(null);
        }
      }
    };
    call.on("localVideoStreamsUpdated", localVideoStreamsUpdatedHandler);
    cleanupFunctions.push(() =>
      call.off("localVideoStreamsUpdated", localVideoStreamsUpdatedHandler)
    );

    // Handle existing remote participants
    const remoteParticipantCleanups = new Map<string, CleanupFunction>();
    for (const remoteParticipant of call.remoteParticipants) {
      onRemoteParticipantAdded(remoteParticipant);
      const cleanup = subscribeToRemoteParticipant(remoteParticipant);
      const participantId = acsUserId;
      remoteParticipantCleanups.set(participantId, cleanup);
    }

    // Subscribe to remote participant updates
    const remoteParticipantsUpdatedHandler = (e: {
      added: RemoteParticipant[];
      removed: RemoteParticipant[];
    }) => {
      for (const remoteParticipant of e.added) {
        onRemoteParticipantAdded(remoteParticipant);
        const cleanup = subscribeToRemoteParticipant(remoteParticipant);
        const participantId = acsUserId;
        remoteParticipantCleanups.set(participantId, cleanup);
      }
      e.removed.forEach((remoteParticipant) => {
        console.log("Remote participant removed from the call.");
        const participantId = acsUserId;
        const cleanup = remoteParticipantCleanups.get(participantId);
        if (cleanup) {
          cleanup();
          remoteParticipantCleanups.delete(participantId);
        }
      });
    };
    call.on("remoteParticipantsUpdated", remoteParticipantsUpdatedHandler);
    cleanupFunctions.push(() => {
      call.off("remoteParticipantsUpdated", remoteParticipantsUpdatedHandler);
      // Cleanup all remote participant subscriptions
      remoteParticipantCleanups.forEach((cleanup) => cleanup());
      remoteParticipantCleanups.clear();
    });
  } catch (error) {
    console.error("Error in subscribeToCall:", error);
  }

  // Return cleanup function
  return () => {
    cleanupFunctions.forEach((cleanup) => cleanup());
  };
}

export function subscribeToRemoteParticipant(
  remoteParticipant: RemoteParticipant
): CleanupFunction {
  const cleanupFunctions: CleanupFunction[] = [];

  try {
    console.log(`Remote participant state: ${remoteParticipant.state}`);

    const stateChangedHandler = () => {
      console.log(`Remote participant state changed: ${remoteParticipant.state}`);
    };
    remoteParticipant.on("stateChanged", stateChangedHandler);
    cleanupFunctions.push(() => remoteParticipant.off("stateChanged", stateChangedHandler));

    // Track remote video stream cleanups
    const remoteVideoStreamCleanups = new Map<number, CleanupFunction>();

    // Handle existing video streams
    remoteParticipant.videoStreams.forEach((remoteVideoStream) => {
      const cleanup = subscribeToRemoteVideoStream(remoteVideoStream);
      remoteVideoStreamCleanups.set(remoteVideoStream.id, cleanup);
    });

    // Subscribe to video stream updates
    const videoStreamsUpdatedHandler = (e: {
      added: RemoteVideoStream[];
      removed: RemoteVideoStream[];
    }) => {
      e.added.forEach((remoteVideoStream) => {
        const cleanup = subscribeToRemoteVideoStream(remoteVideoStream);
        remoteVideoStreamCleanups.set(remoteVideoStream.id, cleanup);
      });
      e.removed.forEach((remoteVideoStream) => {
        console.log("Remote participant video stream was removed.");
        const cleanup = remoteVideoStreamCleanups.get(remoteVideoStream.id);
        if (cleanup) {
          cleanup();
          remoteVideoStreamCleanups.delete(remoteVideoStream.id);
        }
      });
    };
    remoteParticipant.on("videoStreamsUpdated", videoStreamsUpdatedHandler);
    cleanupFunctions.push(() => {
      remoteParticipant.off("videoStreamsUpdated", videoStreamsUpdatedHandler);
      // Cleanup all video stream subscriptions
      remoteVideoStreamCleanups.forEach((cleanup) => cleanup());
      remoteVideoStreamCleanups.clear();
    });
  } catch (error) {
    console.error("Error in subscribeToRemoteParticipant:", error);
  }

  return () => {
    cleanupFunctions.forEach((cleanup) => cleanup());
  };
}

export function subscribeToRemoteVideoStream(
  remoteVideoStream: RemoteVideoStream
): CleanupFunction {
  const renderer = new VideoStreamRenderer(remoteVideoStream);
  let view: VideoStreamRendererView | undefined;
  const remoteVideoContainer = document.createElement("div");
  remoteVideoContainer.className = "remote-video-container";
  remoteVideoContainer.style.width = "100%";
  remoteVideoContainer.style.height = "100%";
  remoteVideoContainer.style.minHeight = "200px";
  remoteVideoContainer.style.backgroundColor = "#000";
  remoteVideoContainer.style.borderRadius = "8px";
  remoteVideoContainer.style.overflow = "hidden";

  // Find or create remote videos gallery container
  let remoteVideosGallery = document.getElementById("remote-videos-gallery");
  if (!remoteVideosGallery) {
    remoteVideosGallery = document.createElement("div");
    remoteVideosGallery.id = "remote-videos-gallery";
    remoteVideosGallery.className = "remote-videos-gallery";
    remoteVideosGallery.style.display = "grid";
    remoteVideosGallery.style.gridTemplateColumns = "repeat(auto-fit, minmax(300px, 1fr))";
    remoteVideosGallery.style.gap = "1rem";
    remoteVideosGallery.style.padding = "1rem";

    // Try to append to main content area
    const mainContent = document.querySelector("main");
    if (mainContent) {
      mainContent.appendChild(remoteVideosGallery);
    } else {
      document.body.appendChild(remoteVideosGallery);
    }
  }

  const createView = async () => {
    try {
      if (!view) {
        view = await renderer.createView();
        remoteVideoContainer.appendChild(view.target);
        if (!remoteVideosGallery?.contains(remoteVideoContainer)) {
          remoteVideosGallery?.appendChild(remoteVideoContainer);
        }
      }
    } catch (e) {
      console.error("Error creating remote video view:", e);
    }
  };

  const disposeView = () => {
    try {
      view?.dispose();
      view = undefined;
      if (remoteVideoContainer.parentNode) {
        remoteVideoContainer.parentNode.removeChild(remoteVideoContainer);
      }
    } catch (e) {
      console.error("Error disposing remote video view:", e);
    }
  };

  const isAvailableChangedHandler = async () => {
    try {
      if (remoteVideoStream.isAvailable) {
        await createView();
      } else {
        disposeView();
      }
    } catch (e) {
      console.error("Error handling remote video availability change:", e);
    }
  };

  remoteVideoStream.on("isAvailableChanged", isAvailableChangedHandler);

  // Create view if stream is already available
  if (remoteVideoStream.isAvailable) {
    createView().catch(console.error);
  }

  // Return cleanup function
  return () => {
    remoteVideoStream.off("isAvailableChanged", isAvailableChangedHandler);
    disposeView();
    renderer.dispose();
  };
}
export async function startVideo(call: Call, deviceManager: DeviceManager) {
  try {
    const localVideoStream = await createLocalVideoStream(deviceManager);
    await call.startVideo(localVideoStream);
  } catch (error) {
    console.error(error);
  }
}
export async function stopVideo(call: Call, localVideoStream: LocalVideoStream) {
  try {
    await call.stopVideo(localVideoStream);
  } catch (error) {
    console.error(error);
  }
}
export async function displayLocalVideoStream(
  localVideoStream: LocalVideoStream
): Promise<VideoStreamRenderer | null> {
  try {
    const localVideoStreamRenderer = new VideoStreamRenderer(localVideoStream);
    const view = await localVideoStreamRenderer.createView();

    // Find or create local video container
    let localVideoContainer = document.getElementById("local-video-container");
    if (!localVideoContainer) {
      localVideoContainer = document.createElement("div");
      localVideoContainer.id = "local-video-container";
      localVideoContainer.className = "local-video-container";
      localVideoContainer.style.width = "100%";
      localVideoContainer.style.maxWidth = "400px";
      localVideoContainer.style.height = "300px";
      localVideoContainer.style.backgroundColor = "#000";
      localVideoContainer.style.borderRadius = "8px";
      localVideoContainer.style.overflow = "hidden";
      localVideoContainer.style.margin = "1rem 0";

      // Try to prepend to main content area
      const mainContent = document.querySelector("main");
      if (mainContent) {
        mainContent.insertBefore(localVideoContainer, mainContent.firstChild);
      } else {
        document.body.insertBefore(localVideoContainer, document.body.firstChild);
      }
    }

    // Clear existing content and add new view
    localVideoContainer.innerHTML = "";
    localVideoContainer.appendChild(view.target);

    return localVideoStreamRenderer;
  } catch (error) {
    console.error("Error displaying local video stream:", error);
    return null;
  }
}

export async function removeLocalVideoStream(localVideoStreamRenderer: VideoStreamRenderer) {
  try {
    const localVideoContainer = document.getElementById("local-video-container");
    if (localVideoContainer) {
      localVideoContainer.innerHTML = "";
    }
    localVideoStreamRenderer.dispose();
  } catch (error) {
    console.error("Error removing local video stream:", error);
  }
}
export async function hangUpCall(call: Call) {
  try {
    await call.hangUp();
  } catch (error) {
    console.error(error);
  }
}
