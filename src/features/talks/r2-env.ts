export type SecretBinding = string | { get(): Promise<string> };

export interface R2Env {
  R2_PUBLIC_URL: string;
  CF_ACCESS_CLIENT_ID?: SecretBinding;
  CF_ACCESS_CLIENT_SECRET?: SecretBinding;
}

export async function resolveSecret(binding: SecretBinding | undefined): Promise<string> {
  if (typeof binding === "string") {
    return binding;
  }
  if (binding && typeof binding.get === "function") {
    return binding.get();
  }
  return "";
}

export async function buildR2AuthHeaders(
  env: Pick<R2Env, "CF_ACCESS_CLIENT_ID" | "CF_ACCESS_CLIENT_SECRET">,
): Promise<Headers> {
  const [clientId, clientSecret] = await Promise.all([
    resolveSecret(env.CF_ACCESS_CLIENT_ID),
    resolveSecret(env.CF_ACCESS_CLIENT_SECRET),
  ]);
  const headers = new Headers();
  headers.append("CF-Access-Client-Id", clientId);
  headers.append("CF-Access-Client-Secret", clientSecret);
  return headers;
}

export function normalizeR2PublicUrl(url: string): string {
  return url.endsWith("/") ? url : `${url}/`;
}
