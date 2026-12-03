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
      <OwnerShell ownerEmail="Somkhandai09@gmail.com">
        <div>Owner Content</div>
      </OwnerShell>
    );
    expect(screen.getByText("Somkhandai09@gmail.com")).toBeInTheDocument();
    expect(screen.getByText("Site Settings")).toBeInTheDocument();
    expect(screen.getByText("Owner Content")).toBeInTheDocument();
  });
});
