export {};

interface OverlayPayload {
  visible: boolean;
  size: number;
  svg: string;
}

interface CrossAirBridge {
  isDesktop: true;
  setOverlay(payload: OverlayPayload): Promise<{ visible: boolean }>;
  getOverlayState(): Promise<OverlayPayload>;
  onOverlayUpdate(callback: (state: OverlayPayload) => void): () => void;
  onOverlayVisibility(callback: (visible: boolean) => void): () => void;
}

declare global {
  interface Window {
    crossAir?: CrossAirBridge;
  }
}
