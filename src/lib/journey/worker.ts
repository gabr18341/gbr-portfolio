/** The renderer in its own thread: scrolling and typing never wait for a frame. */
import type { World, WorkerRequest, WorldEvent } from "./types";
import { createWorld } from "./world";

const scope = self as unknown as {
  postMessage(event: WorldEvent): void;
  onmessage: ((message: MessageEvent<WorkerRequest>) => void) | null;
};

let world: World | null = null;
const early: WorkerRequest[] = [];

function handle(request: WorkerRequest) {
  if (request.type === "init") {
    createWorld({ ...request.options, onEvent: (event) => scope.postMessage(event) }).then(
      (created) => {
        world = created;
        early.splice(0).forEach(handle);
      },
      () => scope.postMessage("fail"),
    );
  } else if (!world) early.push(request);
  else if (request.type === "progress") world.progress(request.q);
  else if (request.type === "resize") world.resize(request.width, request.height);
  else if (request.type === "pointer") world.pointer(request.x, request.y);
  else world.visible(request.on);
}

scope.onmessage = (message) => handle(message.data);
