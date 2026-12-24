const ROOT = "shulehub.us.ci";

const destinations = {
  ["www." + ROOT]: "shulehub.pages.dev",
  ["secretary." + ROOT]: "shulehub-secretary.pages.dev",
  ["teacher." + ROOT]: "shulehub-teacher.pages.dev",
};

function destinationFor(hostname) {
  const host = hostname.toLowerCase();
  if (destinations[host]) return destinations[host];
  const campusHost = /^[a-z0-9]+(?:-[a-z0-9]+)*\.shulehub\.us\.ci$/;
  const legacyLevelHost =
    /^[a-z0-9]+(?:-[a-z0-9]+)*-(primary|secondary|advanced)\.shulehub\.us\.ci$/;
  if (campusHost.test(host) || legacyLevelHost.test(host)) {
    return "shulehub-website.pages.dev";
  }
  return null;
}

export default {
  async fetch(request) {
    const incoming = new URL(request.url);
    const hostname = incoming.hostname.toLowerCase();
    const destination = destinationFor(hostname);

    if (!destination) {
      return new Response("ShuleHub: anwani hii haijatambuliwa.", {
        status: 404,
        headers: { "content-type": "text/plain; charset=utf-8" },
      });
    }

    const upstream = new URL(incoming.pathname + incoming.search, "https://" + destination);
    const headers = new Headers(request.headers);
    headers.set("x-shulehub-original-host", hostname);
    headers.delete("host");

    const proxied = new Request(upstream, {
      method: request.method,
      headers,
      body: ["GET", "HEAD"].includes(request.method) ? undefined : request.body,
      redirect: "manual",
    });

    return fetch(proxied);
  },
};
