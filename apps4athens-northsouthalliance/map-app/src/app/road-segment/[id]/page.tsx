import { Suspense } from "react";
import { notFound } from "next/navigation";
import RoadSegmentDetails from "./RoadSegmentDetails";

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function RoadSegmentPage({
  params,
  searchParams,
}: PageProps) {
  const { id } = await params;
  const segmentId = Number(id);

  if (isNaN(segmentId)) {
    notFound();
  }

  const resolvedSearchParams = await searchParams;
  const filters = {
    fromTimestamp: resolvedSearchParams.fromTimestamp
      ? Number(resolvedSearchParams.fromTimestamp)
      : undefined,
    toTimestamp: resolvedSearchParams.toTimestamp
      ? Number(resolvedSearchParams.toTimestamp)
      : undefined,
    datasetId:
      typeof resolvedSearchParams.datasetId === "string"
        ? resolvedSearchParams.datasetId
        : undefined,
  };

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <RoadSegmentDetails segmentId={segmentId} filters={filters} />
    </Suspense>
  );
}
