// Neon Object Storage — S3-compatible, path-style addressing only.
//
// The browser never sees these credentials. It asks the API for a presigned
// PUT, uploads straight to the bucket, and stores the returned public URL.

import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

export const BUCKET = 'product-images';

export function createStorage(config = {}) {
  const { accessKeyId, secretAccessKey, endpoint, region } = config;

  if (!accessKeyId || !secretAccessKey || !endpoint) return null;

  const client = new S3Client({
    region: region || 'us-east-1',
    endpoint,
    // Required: Neon speaks path-style S3 only.
    forcePathStyle: true,
    credentials: { accessKeyId, secretAccessKey }
  });

  const base = String(endpoint).replace(/\/+$/, '');

  return {
    bucket: BUCKET,

    async presignUpload({ key, contentType, expiresIn = 300 }) {
      const command = new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        ContentType: contentType,
        // Objects are content-addressed by key, so they can be cached hard.
        CacheControl: 'public, max-age=31536000, immutable'
      });

      const uploadUrl = await getSignedUrl(client, command, { expiresIn });
      return { uploadUrl, publicUrl: `${base}/${BUCKET}/${key}` };
    }
  };
}
