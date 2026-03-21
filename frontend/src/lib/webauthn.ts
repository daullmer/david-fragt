// WebAuthn browser helpers — encode/decode for navigator.credentials API

function bufferToBase64url(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
}

function base64urlToBuffer(base64url: string): ArrayBuffer {
  const base64 = base64url.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

export async function startPasskeyRegistration(
  options: Record<string, unknown>
): Promise<Record<string, unknown>> {
  // Convert base64url fields to ArrayBuffers for the browser API
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const pk = (options as any).publicKey;
  const publicKey = {
    ...pk,
    challenge: base64urlToBuffer(pk.challenge),
    user: {
      ...pk.user,
      id: base64urlToBuffer(pk.user.id),
    },
    excludeCredentials: (pk.excludeCredentials || []).map(
      (cred: Record<string, unknown>) => ({
        ...cred,
        id: base64urlToBuffer(cred.id as string),
      })
    ),
  };

  const credential = (await navigator.credentials.create({
    publicKey,
  })) as PublicKeyCredential;

  const response = credential.response as AuthenticatorAttestationResponse;

  // Convert the response back to JSON-friendly format
  return {
    id: credential.id,
    rawId: bufferToBase64url(credential.rawId),
    type: credential.type,
    response: {
      attestationObject: bufferToBase64url(response.attestationObject),
      clientDataJSON: bufferToBase64url(response.clientDataJSON),
      transports: response.getTransports?.() || [],
    },
    clientExtensionResults: credential.getClientExtensionResults(),
  };
}

export async function startPasskeyLogin(
  options: Record<string, unknown>
): Promise<Record<string, unknown>> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const pk = (options as any).publicKey;
  const publicKey = {
    ...pk,
    challenge: base64urlToBuffer(pk.challenge),
    allowCredentials: (pk.allowCredentials || []).map(
      (cred: Record<string, unknown>) => ({
        ...cred,
        id: base64urlToBuffer(cred.id as string),
      })
    ),
  };

  const credential = (await navigator.credentials.get({
    publicKey,
  })) as PublicKeyCredential;

  const response = credential.response as AuthenticatorAssertionResponse;

  return {
    id: credential.id,
    rawId: bufferToBase64url(credential.rawId),
    type: credential.type,
    response: {
      authenticatorData: bufferToBase64url(response.authenticatorData),
      clientDataJSON: bufferToBase64url(response.clientDataJSON),
      signature: bufferToBase64url(response.signature),
      userHandle: response.userHandle
        ? bufferToBase64url(response.userHandle)
        : null,
    },
    clientExtensionResults: credential.getClientExtensionResults(),
  };
}

export function isPasskeySupported(): boolean {
  return (
    typeof window !== "undefined" &&
    !!window.PublicKeyCredential &&
    typeof window.PublicKeyCredential === "function"
  );
}
