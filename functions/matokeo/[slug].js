export async function onRequest({ request }) {
  // Individual result pages were part of the legacy single-school results model.
  // Published student results are now searched securely through the tenant-aware
  // school hostname + student number flow on /matokeo.
  return Response.redirect(new URL("/matokeo", request.url), 302);
}
