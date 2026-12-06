import cloudinary, { assertCloudinaryConfigured } from '../config/cloudinary.js';

export function uploadBuffer(
  buffer,
  { folder, resourceType = 'auto', authenticated = false } = {}
) {
  assertCloudinaryConfigured();

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType,
        ...(authenticated ? { type: 'authenticated', access_mode: 'authenticated' } : {})
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        if (!result) {
          return reject(new Error('Cloudinary returned no upload result.'));
        }

        return resolve(result);
      }
    );

    stream.end(buffer);
  });
}

export function getAuthenticatedAssetUrl(publicId, resourceType) {
  assertCloudinaryConfigured();
  return cloudinary.url(publicId, {
    resource_type: resourceType,
    type: 'authenticated',
    sign_url: true,
    secure: true
  });
}

export async function deleteAuthenticatedAsset(publicId, resourceType) {
  assertCloudinaryConfigured();
  return cloudinary.uploader.destroy(publicId, {
    resource_type: resourceType,
    type: 'authenticated',
    invalidate: true
  });
}
