"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Card,
  Flex,
  Heading,
  Text,
  Button,
  Badge,
  Separator,
  IconButton,
  Dialog,
  ScrollArea,
} from "@radix-ui/themes";
import { Cross1Icon } from "@radix-ui/react-icons";
import {
  getRoadSegmentObservations,
  type RoadSegmentFilters,
  type ObservationData,
} from "@/actions";

interface RoadSegmentDetailsProps {
  segmentId: number;
  filters: RoadSegmentFilters;
}

export default function RoadSegmentDetails({
  segmentId,
  filters,
}: RoadSegmentDetailsProps) {
  const router = useRouter();
  const [observations, setObservations] = useState<ObservationData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedObservation, setSelectedObservation] =
    useState<ObservationData | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    async function fetchObservations() {
      setIsLoading(true);
      setError(null);
      try {
        const data = await getRoadSegmentObservations(segmentId, filters);
        setObservations(data);
      } catch (err) {
        console.error("Error fetching observations:", err);
        setError(
          err instanceof Error ? err.message : "Failed to fetch observations"
        );
      } finally {
        setIsLoading(false);
      }
    }

    fetchObservations();
  }, [
    segmentId,
    filters.fromTimestamp,
    filters.toTimestamp,
    filters.datasetId,
  ]);

  const handleClose = () => {
    // Preserve query params when going back
    const params = new URLSearchParams();
    if (filters.fromTimestamp) {
      params.set("fromTimestamp", filters.fromTimestamp.toString());
    }
    if (filters.toTimestamp) {
      params.set("toTimestamp", filters.toTimestamp.toString());
    }
    if (filters.datasetId) {
      params.set("datasetId", filters.datasetId);
    }
    router.push(`/?${params.toString()}`);
  };

  // Calculate average scores for this segment
  const avgScores = observations.reduce(
    (acc, obs) => {
      if (obs.trashScore) {
        acc.trash.sum += obs.trashScore;
        acc.trash.count++;
      }
      if (obs.vehicleScore) {
        acc.vehicle.sum += obs.vehicleScore;
        acc.vehicle.count++;
      }
      if (obs.sidewalkScore) {
        acc.sidewalk.sum += obs.sidewalkScore;
        acc.sidewalk.count++;
      }
      if (obs.greenCoverScore) {
        acc.greenCover.sum += obs.greenCoverScore;
        acc.greenCover.count++;
      }
      return acc;
    },
    {
      trash: { sum: 0, count: 0 },
      vehicle: { sum: 0, count: 0 },
      sidewalk: { sum: 0, count: 0 },
      greenCover: { sum: 0, count: 0 },
    }
  );

  const getScoreColor = (score: number | undefined) => {
    if (!score) return "gray";
    if (score >= 2.5) return "green";
    if (score >= 1.5) return "yellow";
    return "red";
  };

  // Helper function to get thumbnail URL (256px width)
  const getThumbnailUrl = (photoUrl: string) => {
    // Mapillary URLs can be modified to get thumbnails
    return photoUrl.replace(/(\?|&)width=\d+/, "$1width=256");
  };

  const handleCardClick = (obs: ObservationData) => {
    setSelectedObservation(obs);
    setDialogOpen(true);
  };

  return (
    <Box
      style={{
        position: "fixed",
        top: "12px",
        left: "12px",
        right: "12px",
        width: "100%",
        maxWidth: "min(360px, calc(100vw - 24px))",
        maxHeight: "calc(100vh - 24px)",
        zIndex: 10,
        overflowY: "auto",
        WebkitOverflowScrolling: "touch",
      }}
    >
      <Card size="2">
        <Flex direction="column" gap="3">
          <Flex justify="between" align="center">
            <Heading size="5">Road Segment {segmentId}</Heading>
            <IconButton
              variant="ghost"
              size="2"
              onClick={handleClose}
              aria-label="Close segment infobox."
            >
              <Cross1Icon />
            </IconButton>
          </Flex>

          {isLoading && <Text>Loading observations...</Text>}

          {error && (
            <Box
              p="3"
              style={{
                backgroundColor: "var(--red-3)",
                borderRadius: "var(--radius-2)",
              }}
            >
              <Text color="red">{error}</Text>
            </Box>
          )}

          {!isLoading && !error && (
            <>
              <Separator size="4" />
              <Box>
                <Heading size="3" mb="2">
                  Summary
                </Heading>
                <Flex direction="column" gap="2">
                  <Text>
                    <strong>Total Observations:</strong> {observations.length}
                  </Text>
                  {avgScores.trash.count > 0 && (
                    <Flex align="center" gap="2">
                      <Text>
                        <strong>Avg Trash Score:</strong>
                      </Text>
                      <Badge
                        color={getScoreColor(
                          avgScores.trash.sum / avgScores.trash.count
                        )}
                      >
                        {(avgScores.trash.sum / avgScores.trash.count).toFixed(
                          2
                        )}
                      </Badge>
                    </Flex>
                  )}
                  {avgScores.vehicle.count > 0 && (
                    <Flex align="center" gap="2">
                      <Text>
                        <strong>Avg Vehicle Score:</strong>
                      </Text>
                      <Badge
                        color={getScoreColor(
                          avgScores.vehicle.sum / avgScores.vehicle.count
                        )}
                      >
                        {(
                          avgScores.vehicle.sum / avgScores.vehicle.count
                        ).toFixed(2)}
                      </Badge>
                    </Flex>
                  )}
                  {avgScores.sidewalk.count > 0 && (
                    <Flex align="center" gap="2">
                      <Text>
                        <strong>Avg Sidewalk Score:</strong>
                      </Text>
                      <Badge
                        color={getScoreColor(
                          avgScores.sidewalk.sum / avgScores.sidewalk.count
                        )}
                      >
                        {(
                          avgScores.sidewalk.sum / avgScores.sidewalk.count
                        ).toFixed(2)}
                      </Badge>
                    </Flex>
                  )}
                  {avgScores.greenCover.count > 0 && (
                    <Flex align="center" gap="2">
                      <Text>
                        <strong>Avg Green Cover Score:</strong>
                      </Text>
                      <Badge
                        color={getScoreColor(
                          avgScores.greenCover.sum / avgScores.greenCover.count
                        )}
                      >
                        {(
                          avgScores.greenCover.sum / avgScores.greenCover.count
                        ).toFixed(2)}
                      </Badge>
                    </Flex>
                  )}
                </Flex>
              </Box>

              <Separator size="4" />

              <Box>
                <Heading size="3" mb="3">
                  Observations
                </Heading>

                {observations.length === 0 && (
                  <Text color="gray">
                    No observations found for this segment with the current
                    filters.
                  </Text>
                )}

                <Flex direction="column" gap="3">
                  {observations.map((obs) => (
                    <Card
                      key={obs._id}
                      asChild
                      style={{
                        cursor: "pointer",
                        transition: "all 0.2s ease",
                        border: "1px solid var(--gray-5)",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "translateY(-2px)";
                        e.currentTarget.style.boxShadow =
                          "0 4px 12px rgba(0, 0, 0, 0.1)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "translateY(0)";
                        e.currentTarget.style.boxShadow = "none";
                      }}
                      onClick={() => handleCardClick(obs)}
                    >
                      <Box>
                        {obs.photoUrl && (
                          <Box
                            mb="3"
                            style={{
                              overflow: "hidden",
                              borderRadius: "var(--radius-3)",
                            }}
                          >
                            <img
                              src={getThumbnailUrl(obs.photoUrl)}
                              alt="Observation thumbnail"
                              style={{
                                width: "100%",
                                height: "auto",
                                maxHeight: "180px",
                                objectFit: "cover",
                                display: "block",
                              }}
                            />
                          </Box>
                        )}
                        <Flex direction="column" gap="2">
                          <Text size="1" color="gray" weight="medium">
                            {new Date(obs.timestamp * 1000).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              }
                            )}
                          </Text>
                          <Flex wrap="wrap" gap="2">
                            {obs.trashScore && (
                              <Badge
                                color={getScoreColor(obs.trashScore)}
                                size="2"
                              >
                                Trash: {obs.trashScore}
                              </Badge>
                            )}
                            {obs.vehicleScore && (
                              <Badge
                                color={getScoreColor(obs.vehicleScore)}
                                size="2"
                              >
                                Vehicle: {obs.vehicleScore}
                              </Badge>
                            )}
                            {obs.sidewalkScore && (
                              <Badge
                                color={getScoreColor(obs.sidewalkScore)}
                                size="2"
                              >
                                Sidewalk: {obs.sidewalkScore}
                              </Badge>
                            )}
                            {obs.greenCoverScore && (
                              <Badge
                                color={getScoreColor(obs.greenCoverScore)}
                                size="2"
                              >
                                Green: {obs.greenCoverScore}
                              </Badge>
                            )}
                          </Flex>
                        </Flex>
                      </Box>
                    </Card>
                  ))}
                </Flex>
              </Box>
            </>
          )}
        </Flex>
      </Card>

      {/* Dialog for full observation details */}
      <Dialog.Root open={dialogOpen} onOpenChange={setDialogOpen}>
        <Dialog.Content
          size="4"
          style={{
            maxWidth: "min(900px, 95vw)",
            maxHeight: "95vh",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Flex direction="column" style={{ minHeight: 0, flex: 1 }}>
            <Box mb="3">
              <Dialog.Title size="6">Observation Details</Dialog.Title>
              <Dialog.Description size="2" color="gray" mt="1">
                {selectedObservation &&
                  new Date(selectedObservation.timestamp * 1000).toLocaleString(
                    "en-US",
                    {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    }
                  )}
              </Dialog.Description>
            </Box>

            <Box
              style={{
                flex: 1,
                overflowY: "auto",
                overflowX: "hidden",
                minHeight: 0,
              }}
            >
              {selectedObservation && (
                <Flex direction="column" gap="4" pr="2">
                  {/* Full-size image */}
                  {selectedObservation.photoUrl && (
                    <Card>
                      <img
                        src={selectedObservation.photoUrl}
                        alt="Observation full size"
                        style={{
                          width: "100%",
                          height: "auto",
                          borderRadius: "var(--radius-3)",
                          display: "block",
                        }}
                      />
                    </Card>
                  )}

                  {/* Scores section */}
                  <Card>
                    <Heading size="4" mb="3">
                      Scores
                    </Heading>
                    <Flex direction="column" gap="3">
                      {selectedObservation.trashScore && (
                        <Box>
                          <Flex align="center" gap="2" mb="2">
                            <Text size="3" weight="bold">
                              Trash
                            </Text>
                            <Badge
                              color={getScoreColor(
                                selectedObservation.trashScore
                              )}
                              size="2"
                              radius="full"
                            >
                              Score: {selectedObservation.trashScore}
                            </Badge>
                          </Flex>
                          {selectedObservation.trashDescription && (
                            <Text size="2" style={{ lineHeight: "1.6" }}>
                              {selectedObservation.trashDescription}
                            </Text>
                          )}
                        </Box>
                      )}

                      {selectedObservation.vehicleScore && (
                        <Box>
                          <Flex align="center" gap="2" mb="2">
                            <Text size="3" weight="bold">
                              Vehicle
                            </Text>
                            <Badge
                              color={getScoreColor(
                                selectedObservation.vehicleScore
                              )}
                              size="2"
                              radius="full"
                            >
                              Score: {selectedObservation.vehicleScore}
                            </Badge>
                          </Flex>
                          {selectedObservation.vehicleDescription && (
                            <Text size="2" style={{ lineHeight: "1.6" }}>
                              {selectedObservation.vehicleDescription}
                            </Text>
                          )}
                        </Box>
                      )}

                      {selectedObservation.sidewalkScore && (
                        <Box>
                          <Flex align="center" gap="2" mb="2">
                            <Text size="3" weight="bold">
                              Sidewalk
                            </Text>
                            <Badge
                              color={getScoreColor(
                                selectedObservation.sidewalkScore
                              )}
                              size="2"
                              radius="full"
                            >
                              Score: {selectedObservation.sidewalkScore}
                            </Badge>
                          </Flex>
                          {selectedObservation.sidewalkDescription && (
                            <Text size="2" style={{ lineHeight: "1.6" }}>
                              {selectedObservation.sidewalkDescription}
                            </Text>
                          )}
                        </Box>
                      )}

                      {selectedObservation.greenCoverScore && (
                        <Box>
                          <Flex align="center" gap="2" mb="2">
                            <Text size="3" weight="bold">
                              Green Cover
                            </Text>
                            <Badge
                              color={getScoreColor(
                                selectedObservation.greenCoverScore
                              )}
                              size="2"
                              radius="full"
                            >
                              Score: {selectedObservation.greenCoverScore}
                            </Badge>
                          </Flex>
                          {selectedObservation.greenCover && (
                            <Text size="2" style={{ lineHeight: "1.6" }}>
                              {selectedObservation.greenCover}
                            </Text>
                          )}
                        </Box>
                      )}
                    </Flex>
                  </Card>

                  {/* Descriptions section */}
                  {(selectedObservation.generalDescription ||
                    selectedObservation.detailedDescription) && (
                    <Card>
                      <Heading size="4" mb="3">
                        Descriptions
                      </Heading>
                      <Flex direction="column" gap="3">
                        {selectedObservation.generalDescription && (
                          <Box>
                            <Text size="2" weight="bold" mb="1">
                              General:
                            </Text>
                            <Text size="2" style={{ lineHeight: "1.6" }}>
                              {selectedObservation.generalDescription}
                            </Text>
                          </Box>
                        )}

                        {selectedObservation.detailedDescription && (
                          <Box>
                            <Text size="2" weight="bold" mb="1">
                              Detailed:
                            </Text>
                            <Text size="2" style={{ lineHeight: "1.6" }}>
                              {selectedObservation.detailedDescription}
                            </Text>
                          </Box>
                        )}
                      </Flex>
                    </Card>
                  )}

                  {/* Metadata section */}
                  <Card>
                    <Heading size="4" mb="3">
                      Metadata
                    </Heading>
                    <Flex direction="column" gap="2">
                      {selectedObservation.photoId && (
                        <Flex gap="2">
                          <Text size="2" weight="bold">
                            Photo ID:
                          </Text>
                          <Text size="2" color="gray">
                            {selectedObservation.photoId}
                          </Text>
                        </Flex>
                      )}
                      {selectedObservation.datasetId && (
                        <Flex gap="2">
                          <Text size="2" weight="bold">
                            Dataset:
                          </Text>
                          <Text size="2" color="gray">
                            {selectedObservation.datasetId}
                          </Text>
                        </Flex>
                      )}
                      <Flex gap="2">
                        <Text size="2" weight="bold">
                          Location:
                        </Text>
                        <Text size="2" color="gray">
                          {selectedObservation.lat.toFixed(6)},{" "}
                          {selectedObservation.lon.toFixed(6)}
                        </Text>
                      </Flex>
                      {selectedObservation.referenceRoadId && (
                        <Flex gap="2">
                          <Text size="2" weight="bold">
                            Road ID:
                          </Text>
                          <Text size="2" color="gray">
                            {selectedObservation.referenceRoadId}
                          </Text>
                        </Flex>
                      )}
                    </Flex>
                  </Card>
                </Flex>
              )}
            </Box>

            <Flex gap="3" mt="4" justify="end">
              <Dialog.Close>
                <Button size="3" variant="soft">
                  Close
                </Button>
              </Dialog.Close>
            </Flex>
          </Flex>
        </Dialog.Content>
      </Dialog.Root>
    </Box>
  );
}
