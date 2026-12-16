import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { getMembership } from "@/lib/server/house";
import { identifyPendoVisitor, toIsoTimestamp } from "@/lib/pendo";

/**
 * Identifies the signed-in user to Novus by Pendo once their session and
 * membership have resolved, and again whenever either changes. Renders nothing.
 * Shares the `["membership"]` query with the account and membership pages, so a
 * seat change re-identifies with the new tier.
 */
export function PendoIdentify() {
  const { user } = useCurrentUserState();
  const membership = useQuery({
    queryKey: ["membership"],
    queryFn: () => getMembership(),
    enabled: !!user,
  });

  const id = user?.id ?? null;
  const email = user?.primaryEmail ?? null;
  const fullName = user?.displayName ?? null;
  const emailVerified = user?.emailVerified ?? false;
  const createdAt = user?.createdAt ?? null;
  const membershipPending = !!user && membership.isPending;
  const membershipTier = membership.data?.tier ?? null;
  const membershipStartedAt = toIsoTimestamp(membership.data?.started_at);

  useEffect(() => {
    if (!id || membershipPending) return;
    identifyPendoVisitor({
      id,
      email,
      full_name: fullName,
      emailVerified,
      createdAt,
      membershipTier,
      membershipStartedAt,
    });
  }, [
    id,
    email,
    fullName,
    emailVerified,
    createdAt,
    membershipPending,
    membershipTier,
    membershipStartedAt,
  ]);

  return null;
}
