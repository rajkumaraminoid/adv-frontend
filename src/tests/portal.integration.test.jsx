/**
 * Integration tests for the Client Portal, invite flow, and route isolation.
 * Requires the backend running with seeded data (`python -m app.seed --reset`).
 */
import { describe, expect, it } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "../App.jsx";
import { tokenStore } from "../services/api.js";

const ui = (initialEntries = ["/"]) =>
  render(
    <MemoryRouter initialEntries={initialEntries}>
      <App />
    </MemoryRouter>
  );

describe("Client portal and invite flow", () => {
  it("keeps staff out of /portal and lets staff invite a client", async () => {
    const user = userEvent.setup();
    tokenStore.clear();
    ui(["/portal"]);

    // Redirects to login when unauthenticated, then staff logs in and lands on /
    await screen.findByText("Sign in to your case desk");
    await user.type(screen.getByLabelText("Email"), "admin@lexandmarx.in");
    await user.type(screen.getByLabelText("Password"), "ChangeMe@123");
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByText("Your practice, in view.")).toBeInTheDocument();

    // Staff creates a new client and generates an invite link
    await user.click(await screen.findByRole("link", { name: /Clients/ }));
    await user.click(await screen.findByRole("button", { name: "Add client" }));
    let dialog = await screen.findByRole("dialog");
    const uniqueEmail = `portal.ui.${Date.now()}@example.com`;
    await user.type(within(dialog).getByLabelText(/Name/), "Portal UI Client");
    await user.type(within(dialog).getByLabelText(/Email/), uniqueEmail);
    await user.click(within(dialog).getByRole("button", { name: "Save" }));
    await screen.findByText("Portal UI Client");

    const row = screen.getByText("Portal UI Client").closest("tr");
    await user.click(within(row).getByRole("button", { name: "Invite to portal" }));
    dialog = await screen.findByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Generate invite link" }));
    const linkInput = await within(dialog).findByLabelText("Invite link");
    const invitePath = new URL(linkInput.value).pathname;

    // Log out as staff, then open the invite link as the client
    await user.click(within(dialog).getByRole("button", { name: "Done" }));
    await user.click(screen.getByRole("button", { name: "Log out" }));
    await screen.findByText("Sign in to your case desk");

    ui([invitePath]);
    await screen.findByText("Activate your client portal");
    await user.type(screen.getByLabelText(/Set password/), "ClientPass@123");
    await user.type(screen.getByLabelText(/Confirm password/), "ClientPass@123");
    await user.click(screen.getByRole("button", { name: /Set password/ }));

    expect(await screen.findByRole("heading", { name: "My cases" })).toBeInTheDocument();
    expect(screen.getByText("Read-only client access")).toBeInTheDocument();
  });

  it("isolates seeded client portal routes and hides internal notes", async () => {
    const user = userEvent.setup();
    tokenStore.clear();
    ui(["/cases"]);

    await screen.findByText("Sign in to your case desk");
    await user.type(screen.getByLabelText("Email"), "devi@client.lexandmarx.in");
    await user.type(screen.getByLabelText("Password"), "Client@1234");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    // Client lands on /portal (not /cases) and sees their own case
    expect(await screen.findByRole("heading", { name: "My cases" })).toBeInTheDocument();
    expect(await screen.findByText("DVC.108/2024")).toBeInTheDocument();
    expect(screen.queryByText("Crl.R.C. 2280")).not.toBeInTheDocument();

    // Open case detail and verify Timeline hides internal notes
    await user.click(screen.getByText("DVC.108/2024"));
    await screen.findByText("Mrs. Devi John Peter RAJ v. Mr. Jhon Peter Raj");
    await user.click(screen.getByRole("button", { name: "Timeline" }));
    await waitFor(() => expect(screen.getByText("Updates")).toBeInTheDocument());
    expect(screen.queryByText(/Internal strategy note/)).not.toBeInTheDocument();

    // Navigate to Change password
    await user.click(screen.getByRole("link", { name: /Change password/ }));
    expect(await screen.findByLabelText("Current password")).toBeInTheDocument();
  });
});
