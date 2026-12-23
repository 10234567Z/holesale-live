// nsdeploy-actions-v1 discovery for external callers. This frame has no access
// to either page's action registry. Jobs and requests belong to their own tabs.
const protocol = "nsdeploy-actions-v1";
const peer = window.opener || (window.parent !== window ? window.parent : null);

if (peer) {
  const ready = () => peer.postMessage({ protocol, type: "ready" }, "*");
  const timer = setInterval(ready, 250);
  const stop = () => {
    clearInterval(timer);
    window.removeEventListener("message", connect);
  };
  function connect(event) {
    if (event.source !== peer || !/^https?:\/\//.test(event.origin) ||
        event.data?.protocol !== protocol || event.data.type !== "connect" || event.ports.length !== 1) return;
    stop();
    const [port] = event.ports;
    port.onmessage = ({ data }) => {
      const id = data?.id;
      if (!Number.isSafeInteger(id)) return;
      port.postMessage(data.type === "catalog"
        ? { id, ok: true, value: [] }
        : { id, ok: false, error: "These actions are only available on the owning page." });
    };
  }
  window.addEventListener("message", connect);
  window.addEventListener("pagehide", stop, { once: true });
  setTimeout(stop, 10000);
  ready();
}
