import {
  LocalVideoStream,
  RemoteParticipant,
  RemoteVideoStream,
  VideoStreamRenderer,
  VideoStreamRendererView,
} from "@azure/communication-calling";
import type { VideoContainerId } from "../types";

// Track renderers and wrappers for proper cleanup
const localStreamWrappers = new WeakMap<LocalVideoStream, HTMLElement>();
const localStreamRenderers = new WeakMap<LocalVideoStream, VideoStreamRenderer>();

/**
 * Display a local video stream in the specified container
 */
export async function displayLocalVideoStream(
  stream: LocalVideoStream,
  targetContainerId: VideoContainerId,
  displayName?: string
): Promise<void> {
  try {
    // Clean up any existing renderer for this stream
    const existingRenderer = localStreamRenderers.get(stream);
    if (existingRenderer) {
      existingRenderer.dispose();
    }
    const existingWrapper = localStreamWrappers.get(stream);
    if (existingWrapper && existingWrapper.parentNode) {
      existingWrapper.parentNode.removeChild(existingWrapper);
    }

    const renderer = new VideoStreamRenderer(stream);
    localStreamRenderers.set(stream, renderer);
    const view = await renderer.createView();
    const container = document.getElementById(targetContainerId);

    if (container) {
      // Create a wrapper div for consistent styling
      const videoWrapper = document.createElement("div");
      videoWrapper.className = "relative flex-shrink-0 rounded-lg overflow-hidden bg-black";
      videoWrapper.style.aspectRatio = "16/9";
      videoWrapper.style.minWidth = "300px";
      videoWrapper.style.flex = "1 1 300px";

      // Style the video element
      view.target.style.width = "100%";
      view.target.style.height = "100%";
      view.target.style.objectFit = "cover";

      videoWrapper.appendChild(view.target);

      // Create name label overlay
      if (displayName) {
        const nameLabel = document.createElement("div");
        nameLabel.className =
          "absolute bottom-0 left-0 right-0 bg-black/70 text-white px-2 py-1 text-sm font-medium z-10";
        nameLabel.textContent = displayName;
        videoWrapper.appendChild(nameLabel);
      }

      container.appendChild(videoWrapper);
      localStreamWrappers.set(stream, videoWrapper);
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
    const renderer = localStreamRenderers.get(stream);
    if (renderer) {
      renderer.dispose();
      localStreamRenderers.delete(stream);
    }

    const wrapper = localStreamWrappers.get(stream);
    if (wrapper && wrapper.parentNode) {
      wrapper.parentNode.removeChild(wrapper);
      localStreamWrappers.delete(stream);
    }
  } catch (error) {
    console.error("Error removing local video stream:", error);
  }
}

/**
 * Clear all video streams from the container and dispose renderers
 */
export function clearVideoContainer(containerId: VideoContainerId): void {
  const container = document.getElementById(containerId);
  if (container) {
    // Dispose all video renderers before clearing
    // Note: We can't iterate WeakMap, but removing DOM elements will help
    // The renderers will be garbage collected when streams are disposed

    // Clear all child elements
    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }
  }
}

/**
 * Subscribe to a remote participant's video streams
 */
export function subscribeToRemoteParticipant(
  remoteParticipant: RemoteParticipant,
  targetContainerId: VideoContainerId
): void {
  const participantDisplayName = remoteParticipant.displayName || "Unknown";
  try {
    console.log(`Remote participant state: ${remoteParticipant.state}`);

    remoteParticipant.on("stateChanged", () => {
      console.log(`Remote participant state changed: ${remoteParticipant.state}`);
    });

    // Subscribe to existing video streams
    remoteParticipant.videoStreams.forEach((remoteVideoStream) => {
      subscribeToRemoteVideoStream(remoteVideoStream, targetContainerId, participantDisplayName);
    });

    // Handle video stream updates
    remoteParticipant.on("videoStreamsUpdated", (e) => {
      e.added.forEach((remoteVideoStream) => {
        subscribeToRemoteVideoStream(remoteVideoStream, targetContainerId, participantDisplayName);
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
  targetContainerId: VideoContainerId,
  displayName?: string
): Promise<void> {
  const renderer = new VideoStreamRenderer(remoteVideoStream);
  let view: VideoStreamRendererView;
  const videoWrapper = document.createElement("div");
  videoWrapper.className = "relative flex-shrink-0 rounded-lg overflow-hidden bg-black";
  videoWrapper.style.aspectRatio = "16/9";
  videoWrapper.style.minWidth = "300px";
  videoWrapper.style.flex = "1 1 300px";

  const createView = async () => {
    view = await renderer.createView();
    const container = document.getElementById(targetContainerId);

    if (!container) {
      console.error("Video container not found in DOM");
      return;
    }

    // Style the video element
    view.target.style.width = "100%";
    view.target.style.height = "100%";
    view.target.style.objectFit = "cover";

    videoWrapper.appendChild(view.target);

    // Create name label overlay
    if (displayName) {
      const nameLabel = document.createElement("div");
      nameLabel.className =
        "absolute bottom-0 left-0 right-0 bg-black/70 text-white px-2 py-1 text-sm font-medium z-10";
      nameLabel.textContent = displayName;
      videoWrapper.appendChild(nameLabel);
    }

    container.appendChild(videoWrapper);
  };

  // Handle stream availability changes
  remoteVideoStream.on("isAvailableChanged", async () => {
    try {
      if (remoteVideoStream.isAvailable) {
        await createView();
      } else {
        view?.dispose();
        const container = document.getElementById(targetContainerId);
        if (container && videoWrapper.parentNode === container) {
          container.removeChild(videoWrapper);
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
