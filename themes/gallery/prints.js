// Load only the requested sheet. Stills can arrive independently of the live worlds.
self.onmessage = async ({data: file}) => {
  let blob = null;
  try {
    const result = await fetch('../stills/' + file);
    if (result.ok) blob = await result.blob();
  } catch { /* Keep the colour field when offline. */ }
  self.postMessage({file, blob});
};
