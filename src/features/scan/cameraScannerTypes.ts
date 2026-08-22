/** Shared contract for the platform-specific live camera scanners. */
export interface CameraScannerProps {
  /** Called once with the decoded string the moment a code locks. */
  onScanned: (raw: string) => void;
  /** Called when the user backs out of the camera. */
  onCancel: () => void;
}
