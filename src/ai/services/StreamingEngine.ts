export class StreamingEngine {
  private activeControllers: Map<string, AbortController> = new Map();

  /**
   * Register or create an AbortController for a request ID
   */
  public createController(requestId: string): AbortController {
    this.cancel(requestId);
    const controller = new AbortController();
    this.activeControllers.set(requestId, controller);
    return controller;
  }

  /**
   * Cancel an active stream by requestId
   */
  public cancel(requestId: string): void {
    const controller = this.activeControllers.get(requestId);
    if (controller) {
      controller.abort();
      this.activeControllers.delete(requestId);
    }
  }

  /**
   * Cancel all active streams
   */
  public cancelAll(): void {
    this.activeControllers.forEach((ctrl) => ctrl.abort());
    this.activeControllers.clear();
  }

  /**
   * Cleanup finished stream
   */
  public removeController(requestId: string): void {
    this.activeControllers.delete(requestId);
  }
}

export const streamingEngine = new StreamingEngine();
