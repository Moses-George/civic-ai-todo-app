const failedRequests = new WeakSet<Request>();

export function markPasswordResetEmailFailure(request: Request | undefined) {
  if (request) failedRequests.add(request);
}

export function consumePasswordResetEmailFailure(request: Request) {
  return failedRequests.delete(request);
}
