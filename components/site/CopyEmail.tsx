"use client";

// "Copy my email": puts the address on the clipboard and says so on a receipt slip (I08).
import { Button, Toast, logTuck, useToast } from "@/components/squared";
import { profile } from "@/content/profile";

export default function CopyEmail({ email = profile.email }: { email?: string }) {
  const [open, show] = useToast();
  return (
    <>
      <Button
        kind="plain"
        onClick={() => {
          navigator.clipboard?.writeText(email).catch(() => {});
          show();
          logTuck("Copied the email.");
        }}
      >
        Copy my email
      </Button>
      <Toast open={open}>
        <b>Copied.</b> {email}
      </Toast>
    </>
  );
}
