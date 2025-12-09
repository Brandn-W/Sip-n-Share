import {
  LocalVideoStream,
  RemoteParticipant,
  RemoteVideoStream,
  VideoStreamRenderer,
  VideoStreamRendererView,
} from "@azure/communication-calling";
import type { VideoContainerId } from "../types";

/**
 * Display a local video stream in the specified container
 */
export async function displayLocalVideoStream(
  stream: LocalVideoStream,
  targetContainerId: VideoContainerId
): Promise<void> {
  try {
    const renderer = new VideoStreamRenderer(stream);
    const view = await renderer.createView();
    const container = document.getElementById(targetContainerId);

    if (container) {
      container.appendChild(view.target);
    } else {
      console.error(`Container with id '${targetContainerId}' not found`);
    }
  } catch (error) {
    console.error("Error displaying local video stream:", error);
  }
}

/**
 * Remove and dispose a local video stream
 */
export async function removeLocalVideoStream(stream: LocalVideoStream): Promise<void> {
  try {
    const renderer = new VideoStreamRenderer(stream);
    renderer.dispose();
  } catch (error) {
    console.error("Error removing local video stream:", error);
  }
}

/**
 * Subscribe to a remote participant's video streams
 */
export function subscribeToRemoteParticipant(
  remoteParticipant: RemoteParticipant,
  targetContainerId: VideoContainerId
): void {
  try {
    console.log(`Remote participant state: ${remoteParticipant.state}`);

    remoteParticipant.on("stateChanged", () => {
      console.log(`Remote participant state changed: ${remoteParticipant.state}`);
    });

    // Subscribe to existing video streams
    remoteParticipant.videoStreams.forEach((remoteVideoStream) => {
      subscribeToRemoteVideoStream(remoteVideoStream, targetContainerId);
    });

    // Handle video stream updates
    remoteParticipant.on("videoStreamsUpdated", (e) => {
      e.added.forEach((remoteVideoStream) => {
        subscribeToRemoteVideoStream(remoteVideoStream, targetContainerId);
      });
      e.removed.forEach((remoteVideoStream) => {
        console.log("Remote participant video stream was removed.", remoteVideoStream.id);
      });
    });
  } catch (error) {
    console.error("Error subscribing to remote participant:", error);
  }
}

/**
 * Subscribe to a remote video stream and handle its lifecycle
 */
async function subscribeToRemoteVideoStream(
  remoteVideoStream: RemoteVideoStream,
  targetContainerId: VideoContainerId
): Promise<void> {
  const renderer = new VideoStreamRenderer(remoteVideoStream);
  let view: VideoStreamRendererView;
  const remoteVideoContainer = document.createElement("div");

  const createView = async () => {
    view = await renderer.createView();
    const remoteVideosGallery = document.getElementById(targetContainerId);

    if (!remoteVideosGallery) {
      console.error("Remote video container not found in DOM");
      return;
    }

    remoteVideoContainer.appendChild(view.target);
    remoteVideosGallery.appendChild(remoteVideoContainer);
  };

  // Handle stream availability changes
  remoteVideoStream.on("isAvailableChanged", async () => {
    try {
      if (remoteVideoStream.isAvailable) {
        await createView();
      } else {
        view?.dispose();
        const remoteVideosGallery = document.getElementById(targetContainerId);
        if (remoteVideosGallery && remoteVideoContainer.parentNode === remoteVideosGallery) {
          remoteVideosGallery.removeChild(remoteVideoContainer);
        }
      }
    } catch (error) {
      console.error("Error handling remote video stream availability change:", error);
    }
  });

  // Display if stream is already available
  if (remoteVideoStream.isAvailable) {
    try {
      await createView();
    } catch (error) {
      console.error("Error creating remote video view:", error);
    }
  }
}
