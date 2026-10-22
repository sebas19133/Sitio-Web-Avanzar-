const localApiHosts = ["localhost", "127.0.0.1"];
window.AVANZAR_API_BASE_URL = localApiHosts.includes(window.location.hostname)
  ? `http://${window.location.hostname}:3000`
  : "";
