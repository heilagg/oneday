import { headers } from "next/headers";
import { auth } from "./auth";

/** Whether the request comes from a signed-in student with a verified email. */
export async function signedIn(): Promise<"yes" | "no" | "unavailable"> {
  // Outside the try: reading headers is what makes Next.js render the page per request.
  const requestHeaders = await headers();
  try {
    const session = await auth().api.getSession({ headers: requestHeaders });
    return session?.user.emailVerified ? "yes" : "no";
  } catch {
    return "unavailable"; // no database or mail configuration, or the database is down
  }
}
