"use client";

import {
  Box,
  SegmentedControl,
  DropdownMenu,
  IconButton,
  Flex,
  Card,
} from "@radix-ui/themes";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useCallback, useState } from "react";
import { BarChart3, Trash2, Car, Footprints, Trees } from "lucide-react";

export type ScoreType =
  | "average"
  | "trash"
  | "vehicle"
  | "sidewalk"
  | "greenCover";

const SCORE_OPTIONS = [
  { label: "Average", value: "average", icon: BarChart3 },
  { label: "Trash", value: "trash", icon: Trash2 },
  { label: "Vehicle", value: "vehicle", icon: Car },
  { label: "Sidewalk", value: "sidewalk", icon: Footprints },
  { label: "Green", value: "greenCover", icon: Trees },
];

export default function VisualizationBar() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const currentScore =
    (searchParams.get("scoreType") as ScoreType) || "average";

  const currentOption =
    SCORE_OPTIONS.find((opt) => opt.value === currentScore) || SCORE_OPTIONS[0];

  const handleScoreChange = useCallback(
    (value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("scoreType", value);
      router.push(`${pathname}?${params.toString()}`);
      setDropdownOpen(false);
    },
    [searchParams, router, pathname]
  );

  return (
    <>
      {/* Desktop Version - Segmented Control */}
      <Card
        className="visualization-bar-desktop"
        size="2"
        style={{
          position: "fixed",
          top: "12px",
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 10,
          padding: "8px",
        }}
      >
        <SegmentedControl.Root
          value={currentScore}
          onValueChange={handleScoreChange}
          size="2"
        >
          {SCORE_OPTIONS.map((option) => {
            const Icon = option.icon;
            return (
              <SegmentedControl.Item key={option.value} value={option.value}>
                <Flex align={"center"}>
                  <Icon size={16} style={{ marginRight: "6px" }} />
                  {option.label}
                </Flex>
              </SegmentedControl.Item>
            );
          })}
        </SegmentedControl.Root>
      </Card>

      {/* Mobile Version - Dropdown Menu */}
      <Box
        className="visualization-bar-mobile"
        style={{
          position: "fixed",
          top: "12px",
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 10,
        }}
      >
        <DropdownMenu.Root open={dropdownOpen} onOpenChange={setDropdownOpen}>
          <DropdownMenu.Trigger>
            <IconButton
              size="3"
              variant="solid"
              style={{
                backgroundColor: "white",
                color: "var(--gray-12)",
              }}
            >
              {(() => {
                const Icon = currentOption.icon;
                return <Icon size={20} />;
              })()}
            </IconButton>
          </DropdownMenu.Trigger>
          <DropdownMenu.Content>
            {SCORE_OPTIONS.map((option) => {
              const Icon = option.icon;
              return (
                <DropdownMenu.Item
                  key={option.value}
                  onClick={() => handleScoreChange(option.value)}
                >
                  <Icon size={16} style={{ marginRight: "8px" }} />
                  {option.label}
                </DropdownMenu.Item>
              );
            })}
          </DropdownMenu.Content>
        </DropdownMenu.Root>
      </Box>

      {/* CSS for responsive behavior is in globals.css */}
    </>
  );
}
