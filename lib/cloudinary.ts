import { v2 as cloudinary, type UploadApiOptions } from 'cloudinary';
import dns from 'node:dns';
import https from 'node:https';

const DNS_TTL_MS = 5 * 60 * 1000;
const UPLOAD_TIMEOUT_MS = 60_000;
const CLOUDINARY_API_HOST = 'api.cloudinary.com';

let cachedIpv4: { address: string; expiresAt: number } | null = null;
let inflightLookup: Promise<string> | null = null;

function resolveCloudinaryIpv4(): Promise<string> {
  if (cachedIpv4 && cachedIpv4.expiresAt > Date.now()) {
    return Promise.resolve(cachedIpv4.address);
  }
  inflightLookup ??= dns.promises
    .lookup(CLOUDINARY_API_HOST, { family: 4 })
    .then(({ address }) => {
      cachedIpv4 = { address, expiresAt: Date.now() + DNS_TTL_MS };
      return address;
    })
    .finally(() => {
      inflightLookup = null;
    });
  return inflightLookup;
}

const agent = new https.Agent({
  keepAlive: true,
  lookup(hostname, options, callback) {
    if (hostname === CLOUDINARY_API_HOST) {
      resolveCloudinaryIpv4()
        .then((address) => {
          if (options && options.all) {
            callback(null, [{ address, family: 4 }]);
          } else {
            callback(null, address, 4);
          }
        })
        .catch(() => {
          dns.lookup(hostname, options, callback);
        });
      return;
    }
    dns.lookup(hostname, options, callback);
  },
});

export function uploadImage(dataUri: string, options: UploadApiOptions = {}) {
  return cloudinary.uploader.upload(dataUri, {
    folder: 'boutique',
    resource_type: 'image',
    timeout: UPLOAD_TIMEOUT_MS,
    agent,
    ...options,
  });
}

export function destroyImage(publicId: string) {
  // Runtime `destroy` forwards `options` to `post()`, which supports `agent` and `timeout`.
  const options = { agent, timeout: UPLOAD_TIMEOUT_MS } as { resource_type?: 'image' };
  return cloudinary.uploader.destroy(publicId, options);
}

export { cloudinary };
