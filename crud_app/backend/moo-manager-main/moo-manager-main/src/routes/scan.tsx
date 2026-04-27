import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Camera, X } from "lucide-react";
import { Html5Qrcode } from "html5-qrcode";
import { AppLayout } from "@/components/AppLayout";
import { RequireAuth } from "@/components/RequireAuth";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/scan")({
  component: () => (
    <RequireAuth>
      <AppLayout title="Scan Cow QR">
        <ScanPage />
      </AppLayout>
    </RequireAuth>
  ),
});

function ScanPage() {
  const navigate = useNavigate();
  const [scanning, setScanning] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);

  const start = async () => {
    setScanning(true);
    try {
      const scanner = new Html5Qrcode("qr-reader");
      scannerRef.current = scanner;
      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decoded) => {
          // Try parse cow URL
          const match = decoded.match(/\/cow\/([0-9a-f-]{36})/i);
          if (match) {
            stop();
            navigate({ to: "/cow/$id", params: { id: match[1] } });
          } else if (/^[0-9a-f-]{36}$/i.test(decoded)) {
            stop();
            navigate({ to: "/cow/$id", params: { id: decoded } });
          } else {
            toast.info("Not a cow QR code");
          }
        },
        () => {} // ignore decode errors
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Camera failed");
      setScanning(false);
    }
  };

  const stop = async () => {
    try {
      if (scannerRef.current?.isScanning) await scannerRef.current.stop();
      scannerRef.current?.clear();
    } catch { /* ignore */ }
    scannerRef.current = null;
    setScanning(false);
  };

  useEffect(() => () => { stop(); }, []);

  return (
    <div className="max-w-md mx-auto space-y-4">
      <div className="bg-card border border-border rounded-xl p-6 shadow-[var(--shadow-sm)] text-center">
        <h3 className="font-display text-lg font-bold mb-2">QR Scanner</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Point your camera at a cow's QR code to view its profile, milk history, and health status.
        </p>

        <div id="qr-reader" className="rounded-lg overflow-hidden bg-black/5 min-h-[280px] flex items-center justify-center">
          {!scanning && <Camera className="h-12 w-12 text-muted-foreground" />}
        </div>

        <div className="mt-4">
          {!scanning ? (
            <Button onClick={start} className="w-full"><Camera className="h-4 w-4 mr-1" /> Start Camera</Button>
          ) : (
            <Button onClick={stop} variant="outline" className="w-full"><X className="h-4 w-4 mr-1" /> Stop</Button>
          )}
        </div>
      </div>
    </div>
  );
}
