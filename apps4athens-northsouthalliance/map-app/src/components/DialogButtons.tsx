"use client";

import { Dialog, Button, Flex, Text, Heading, Box } from "@radix-ui/themes";
import { InfoCircledIcon, Share1Icon } from "@radix-ui/react-icons";

export default function DialogButtons() {
  return (
    <Flex
      gap="2"
      style={{
        position: "fixed",
        bottom: "12px",
        right: "12px",
        zIndex: 1000,
        flexWrap: "wrap",
        justifyContent: "flex-end",
      }}
    >
      {/* About Dialog */}
      <Dialog.Root>
        <Dialog.Trigger>
          <Button
            variant="solid"
            size="2"
            style={{ cursor: "pointer" }}
            className="dialog-button"
          >
            <InfoCircledIcon />
            About
          </Button>
        </Dialog.Trigger>
        <Dialog.Content maxWidth="min(450px, calc(100vw - 32px))">
          <Dialog.Title>
            <Heading size="6">About This App</Heading>
          </Dialog.Title>
          <Box mb="4">
            <Text as="p" mb="3">
              This is a mobile-friendly web application that visualizes urban
              analytics data in the city of Athens, Greece.
            </Text>
            <Text as="p" mb="3">
              The app displays urban quality scores aggregated to street level
              geometries, allowing you to explore and analyze various urban
              metrics across different areas of the city.
            </Text>
            <Text as="p">
              Use the filters panel to customize the data view and click on any
              road segment to see detailed information about that specific
              location.
            </Text>
          </Box>
          <Flex gap="3" mt="4" justify="end">
            <Dialog.Close>
              <Button variant="soft">Close</Button>
            </Dialog.Close>
          </Flex>
        </Dialog.Content>
      </Dialog.Root>

      {/* Share Dialog */}
      <Dialog.Root>
        <Dialog.Trigger>
          <Button
            variant="solid"
            size="2"
            style={{ cursor: "pointer" }}
            className="dialog-button"
          >
            <Share1Icon />
            Share
          </Button>
        </Dialog.Trigger>
        <Dialog.Content maxWidth="min(450px, calc(100vw - 32px))">
          <Dialog.Title>
            <Heading size="6">Share This View</Heading>
          </Dialog.Title>
          <Box mb="4">
            <Text as="p" mb="3">
              Share this map view with others to collaborate and discuss urban
              analytics data.
            </Text>
            <Text as="p" mb="3">
              You can copy the URL below to share the current view with applied
              filters and selected road segments.
            </Text>
            <Text as="p" weight="bold">
              URL: {typeof window !== "undefined" ? window.location.href : ""}
            </Text>
          </Box>
          <Flex gap="3" mt="4" justify="end">
            <Dialog.Close>
              <Button variant="soft">Close</Button>
            </Dialog.Close>
          </Flex>
        </Dialog.Content>
      </Dialog.Root>
    </Flex>
  );
}
