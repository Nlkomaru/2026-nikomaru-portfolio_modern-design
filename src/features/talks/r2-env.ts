export interface R2HttpMetadataLike {
  contentType?: string;
}

export interface R2ObjectBodyLike {
  body: ReadableStream<Uint8Array> | null;
  httpEtag?: string;
  httpMetadata?: R2HttpMetadataLike;
  writeHttpMetadata?(headers: Headers): void;
  json<T = unknown>(): Promise<T>;
  text(): Promise<string>;
}

export interface R2BucketLike {
  get(key: string): Promise<R2ObjectBodyLike | null>;
}

export interface R2Env {
  SLIDE_BUCKET?: R2BucketLike;
}
