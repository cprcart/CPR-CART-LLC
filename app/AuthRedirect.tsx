"use client";

import { useEffect } from "react";

/** Identity emails link to the homepage, so pass their tokens on to the sign-in page. */
export default function AuthRedirect() {
  useEffect(() => {
    const { hash, pathname } = window.location;
    if (pathname !== "/admin" && /^#(confirmation|recovery|invite)_token=/.test(hash)) {
      window.location.replace(`/admin${hash}`);
    }
  }, []);
  return null;
}
