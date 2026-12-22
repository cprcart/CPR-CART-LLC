import "server-only";
import { getUser } from "@netlify/identity";
import { OWNER_EMAIL } from "./site";

/**
 * True only for the owner's account with a confirmed email address. Anyone can
 * create an Identity account, so being signed in is not enough to publish.
 */
export async function isOwner(): Promise<boolean> {
  const user = await getUser();
  return Boolean(user?.confirmedAt) && user?.email?.toLowerCase() === OWNER_EMAIL;
}
