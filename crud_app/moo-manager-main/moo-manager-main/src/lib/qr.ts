import QRCode from "qrcode";

export async function generateCowQR(cowId: string, baseUrl?: string): Promise<string> {
  const origin = baseUrl ?? (typeof window !== "undefined" ? window.location.origin : "");
  const url = `${origin}/cow/${cowId}`;
  return QRCode.toDataURL(url, {
    width: 512,
    margin: 2,
    color: { dark: "#1a3a2e", light: "#ffffff" },
  });
}

export function cowPublicUrl(cowId: string) {
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  return `${origin}/cow/${cowId}`;
}
