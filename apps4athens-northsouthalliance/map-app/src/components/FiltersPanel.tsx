"use client";

import { useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import {
  Box,
  Button,
  Card,
  Flex,
  Text,
  TextField,
  IconButton,
  Separator,
  Dialog,
} from "@radix-ui/themes";
import {
  ChevronDownIcon,
  ChevronUpIcon,
  Cross2Icon,
} from "@radix-ui/react-icons";
import { SlidersHorizontal } from "lucide-react";

export default function FiltersPanel() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [isMinimized, setIsMinimized] = useState(false);
  const [mobileDialogOpen, setMobileDialogOpen] = useState(false);

  // Derive initial form values from URL params
  const getInitialFromTimestamp = () => {
    const fromParam = searchParams.get("fromTimestamp");
    if (fromParam) {
      const date = new Date(Number(fromParam) * 1000);
      return date.toISOString().split("T")[0];
    }
    return "";
  };

  const getInitialToTimestamp = () => {
    const toParam = searchParams.get("toTimestamp");
    if (toParam) {
      const date = new Date(Number(toParam) * 1000);
      return date.toISOString().split("T")[0];
    }
    return "";
  };

  const getInitialDatasetId = () => {
    return searchParams.get("datasetId") || "";
  };

  // Form state - initialize from URL params
  const [fromTimestamp, setFromTimestamp] = useState(getInitialFromTimestamp);
  const [toTimestamp, setToTimestamp] = useState(getInitialToTimestamp);
  const [datasetId, setDatasetId] = useState(getInitialDatasetId);

  // Hide filters panel when on a road segment page
  if (pathname.startsWith("/road-segment/")) {
    return null;
  }

  const handleApply = () => {
    const params = new URLSearchParams();

    // Preserve existing scoreType if present
    const currentScoreType = searchParams.get("scoreType");
    if (currentScoreType) {
      params.set("scoreType", currentScoreType);
    }

    // Convert date strings to Unix timestamps if provided
    if (fromTimestamp) {
      const timestamp = Math.floor(new Date(fromTimestamp).getTime() / 1000);
      params.set("fromTimestamp", timestamp.toString());
    }
    if (toTimestamp) {
      const timestamp = Math.floor(
        new Date(toTimestamp + "T23:59:59").getTime() / 1000
      );
      params.set("toTimestamp", timestamp.toString());
    }
    if (datasetId.trim()) {
      params.set("datasetId", datasetId.trim());
    }

    // Update URL with new params
    router.push(`/?${params.toString()}`);
    setMobileDialogOpen(false);
  };

  const handleClear = () => {
    setFromTimestamp("");
    setToTimestamp("");
    setDatasetId("");

    // Preserve scoreType when clearing filter params
    const currentScoreType = searchParams.get("scoreType");
    if (currentScoreType) {
      router.push(`/?scoreType=${currentScoreType}`);
    } else {
      router.push("/");
    }
  };

  const hasActiveFilters =
    searchParams.get("fromTimestamp") ||
    searchParams.get("toTimestamp") ||
    searchParams.get("datasetId");

  const filterInputs = (
    <Flex direction="column" gap="3">
      {/* Filter inputs */}
      <Box>
        <Text as="label" size="2" weight="medium" mb="1">
          From Date
        </Text>
        <TextField.Root
          type="date"
          value={fromTimestamp}
          onChange={(e) => setFromTimestamp(e.target.value)}
          placeholder="Select start date"
        />
      </Box>

      <Box>
        <Text as="label" size="2" weight="medium" mb="1">
          To Date
        </Text>
        <TextField.Root
          type="date"
          value={toTimestamp}
          onChange={(e) => setToTimestamp(e.target.value)}
          placeholder="Select end date"
        />
      </Box>

      <Box>
        <Text as="label" size="2" weight="medium" mb="1">
          Dataset ID
        </Text>
        <TextField.Root
          value={datasetId}
          onChange={(e) => setDatasetId(e.target.value)}
          placeholder="Enter dataset ID"
        />
      </Box>

      <Separator size="4" />

      {/* Action buttons */}
      <Flex gap="2" justify="end">
        <Button
          variant="soft"
          color="gray"
          onClick={handleClear}
          disabled={!hasActiveFilters}
        >
          <Cross2Icon />
          Clear
        </Button>
        <Button onClick={handleApply}>Apply</Button>
      </Flex>
    </Flex>
  );

  return (
    <>
      {/* Desktop Version - Card Panel */}
      <Box
        className="filters-panel-desktop"
        style={{
          position: "fixed",
          top: "12px",
          left: "12px",
          zIndex: 10,
          maxWidth: "360px",
          width: "100%",
        }}
      >
        <Card size="2">
          <Flex direction="column" gap="3">
            {/* Header with minimize button */}
            <Flex justify="between" align="center">
              <Text size="4" weight="bold">
                Filters
              </Text>
              <IconButton
                variant="ghost"
                size="2"
                onClick={() => setIsMinimized(!isMinimized)}
                aria-label={isMinimized ? "Expand filters" : "Minimize filters"}
              >
                {isMinimized ? <ChevronDownIcon /> : <ChevronUpIcon />}
              </IconButton>
            </Flex>

            {!isMinimized && <>{filterInputs}</>}
          </Flex>
        </Card>
      </Box>

      {/* Mobile Version - Icon Button with Dialog */}
      <Box
        className="filters-panel-mobile"
        style={{
          position: "fixed",
          top: "12px",
          left: "12px",
          zIndex: 10,
        }}
      >
        <Dialog.Root open={mobileDialogOpen} onOpenChange={setMobileDialogOpen}>
          <Dialog.Trigger>
            <IconButton
              size="3"
              variant="solid"
              style={{
                backgroundColor: "white",
                color: "var(--gray-12)",
              }}
            >
              <SlidersHorizontal size={20} />
            </IconButton>
          </Dialog.Trigger>

          <Dialog.Content style={{ maxWidth: "calc(100vw - 24px)" }}>
            <Dialog.Title>Filters</Dialog.Title>
            <Dialog.Description size="2" mb="4">
              Filter observations by date range and dataset
            </Dialog.Description>

            {filterInputs}
          </Dialog.Content>
        </Dialog.Root>
      </Box>
    </>
  );
}
