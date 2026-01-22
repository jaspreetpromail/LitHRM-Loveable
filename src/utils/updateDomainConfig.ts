export const updateBrowserHost = (newSubdomain: string,pathname:string) => {
  const { protocol, hostname } = window.location;

  const hostParts = hostname.split('.');

  hostParts[0] = newSubdomain;

  const newHost = hostParts.join('.');

  window.location.replace(
    `${protocol}//${newHost}/${pathname}`
  );
};
