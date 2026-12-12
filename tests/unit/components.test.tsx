import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  Alert,
  Badge,
  Button,
  EmptyState,
  Input,
  Select,
} from "@/components/ui";
import { WatchPlaceholder } from "@/components/watches/WatchPlaceholder";
import { OwnerShell } from "@/components/owner/OwnerShell";
import { FestivalBanner } from "@/components/home/FestivalBanner";
import { Footer } from "@/components/layout/Footer";
import { DEFAULT_SITE_SETTINGS } from "@/types/database";

describe("WatchoSpec UI Component Library", () => {
  it("renders Button, Input, Select, Badge, and Alert", () => {
    render(
      <div>
        <Button>Compare Now</Button>
        <Input label="Case Diameter" placeholder="40 mm" />
        <Select
          label="Movement"
          options={[{ value: "auto", label: "Automatic" }]}
        />
        <Badge variant="sample">Sample Data</Badge>
        <Alert variant="warning" title="Notice">
          Test alert message
        </Alert>
      </div>
    );

    expect(screen.getByRole("button", { name: "Compare Now" })).toBeInTheDocument();
    expect(screen.getByLabelText("Case Diameter")).toBeInTheDocument();
    expect(screen.getByLabelText("Movement")).toBeInTheDocument();
    expect(screen.getByText("Sample Data")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Test alert message");
  });

  it("renders WatchPlaceholder with 'Image pending' label", () => {
    render(<WatchPlaceholder />);
    expect(screen.getByText("Image pending")).toBeInTheDocument();
  });

  it("renders EmptyState", () => {
    render(
      <EmptyState
        title="No watches found"
        description="Try another brand filter."
      />
    );
    expect(screen.getByText("No watches found")).toBeInTheDocument();
  });

  it("renders OwnerShell sidebar navigation and owner email", () => {
    render(
      <OwnerShell ownerEmail="somkhandai09@gmail.com">
        <div>Owner Content</div>
      </OwnerShell>
    );
    expect(screen.getByText("somkhandai09@gmail.com")).toBeInTheDocument();
    expect(screen.getByText("Theme & Media Studio")).toBeInTheDocument();
    expect(screen.getByText("Owner Content")).toBeInTheDocument();
  });

  it("hides campaign banner badge pill when Banner Badge is empty or set to Custom", () => {
    const baseSettings = {
      ...DEFAULT_SITE_SETTINGS,
      festival_banner_enabled: true,
      festival_banner_headline: "Monsoon Horology Edit",
      theme_studio: {
        ...DEFAULT_SITE_SETTINGS.theme_studio,
        banner_title: "Monsoon Horology Edit",
        active_preset: "Custom" as const,
        banner_badge: "",
      },
    };

    const { rerender } = render(<FestivalBanner settings={baseSettings} />);
    expect(screen.getByText("Monsoon Horology Edit")).toBeInTheDocument();
    expect(screen.queryByText("Custom")).not.toBeInTheDocument();
    expect(screen.queryByText("Featured Sale")).not.toBeInTheDocument();

    rerender(
      <FestivalBanner
        settings={{
          ...baseSettings,
          theme_studio: {
            ...baseSettings.theme_studio,
            banner_badge: "Custom",
          },
        }}
      />
    );
    expect(screen.queryByText("Custom")).not.toBeInTheDocument();

    rerender(
      <FestivalBanner
        settings={{
          ...baseSettings,
          theme_studio: {
            ...baseSettings.theme_studio,
            banner_badge: "Festival Special",
          },
        }}
      />
    );
    expect(screen.getByText("Festival Special")).toBeInTheDocument();
  });

  it("renders Footer with public contact email watchospec@gmail.com", () => {
    expect(DEFAULT_SITE_SETTINGS.contact_gmail).toBe("watchospec@gmail.com");
    render(<Footer settings={DEFAULT_SITE_SETTINGS} />);
    const emailLink = screen.getByRole("link", { name: "watchospec@gmail.com" });
    expect(emailLink).toHaveAttribute("href", "mailto:watchospec@gmail.com");
  });
});
