import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

let client: S3Client | undefined;

function getClient() {
  client ??= new S3Client({
    region: process.env.AWS_REGION ?? "us-east-1",
    ...(process.env.S3_ENDPOINT && {
      endpoint: process.env.S3_ENDPOINT,
      forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true",
    }),
  });
  return client;
}

export async function storagePut(
  key: string,
  body: Buffer,
  contentType: string,
): Promise<{ url: string }> {
  const bucket = process.env.S3_BUCKET;
  if (!bucket) {
    throw new Error("S3_BUCKET must be configured to upload files");
  }

  const safeKey = key.split("/").map(encodeURIComponent).join("/");
  await getClient().send(new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    Body: body,
    ContentType: contentType,
  }));

  const publicBaseUrl = process.env.S3_PUBLIC_BASE_URL?.replace(/\/+$/, "");
  const region = process.env.AWS_REGION ?? "us-east-1";
  return {
    url: publicBaseUrl
      ? `${publicBaseUrl}/${safeKey}`
      : `https://${bucket}.s3.${region}.amazonaws.com/${safeKey}`,
  };
}
