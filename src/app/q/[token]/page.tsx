import React, { Suspense } from "react";
import { getQuoteByToken } from "@/lib/db";
import { sanitizeQuoteForClient } from "@/types/quote";
import { ClientPortal } from "@/components/ClientPortal";

async function PublicQuoteLoader({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ d?: string }>;
}) {
  const { token } = await params;
  const { d } = await searchParams;

  const record = await getQuoteByToken(token);
  const initialView = record ? sanitizeQuoteForClient(record) : null;

  return (
    <ClientPortal
      token={token}
      initialView={initialView}
      encodedSnapshot={d}
    />
  );
}

export default function PublicQuotePage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ d?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#EAE7DF] flex items-center justify-center p-6">
          <div className="rounded-lg border border-[#E2DFD7] bg-white px-6 py-4 text-xs font-mono text-[#6B6860]">
            Loading proposal...
          </div>
        </div>
      }
    >
      <PublicQuoteLoader params={params} searchParams={searchParams} />
    </Suspense>
  );
}
