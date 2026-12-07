/**
 * Integration tests for public /register, pending approval, and Account access Approve/Reject.
 */
import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "../App.jsx";
import { tokenStore } from "../services/api.js";

const ui = (initialEntries = ["/login"]) =>
  render(
    <MemoryRouter initialEntries={initialEntries}>
      <App />
    </MemoryRouter>
  );

describe("Public registration and admin approval", () => {
  it("registers a pending user from /login -> /register, then admin approves in Account access", async () => {
    const user = userEvent.setup();
    tokenStore.clear();
    ui(["/login"]);

    await user.click(await screen.findByRole("link", { name: "Create account" }));
    await screen.findByText("Create an account");

    const uniqueEmail = `reg.ui.${Date.now()}@example.com`;
    await user.type(screen.getByLabelText("Full name"), "Reg UI User");
    await user.type(screen.getByLabelText("Email"), uniqueEmail);
    await user.type(screen.getByLabelText(/Password \(8\+ characters\)/), "RegPass@123");
    await user.type(screen.getByLabelText("Confirm password"), "RegPass@123");
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByText("Account pending approval")).toBeInTheDocument();

    // Admin logs in and approves the pending user as Advocate
    await user.click(screen.getByRole("link", { name: "Back to sign in" }));
    await user.type(screen.getByLabelText("Email"), "admin@lexandmarx.in");
    await user.type(screen.getByLabelText("Password"), "ChangeMe@123");
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByText("OFFICE WORKSPACE")).toBeInTheDocument();

    await user.click(await screen.findByRole("link", { name: /Account access/ }));
    const row = (await screen.findByText("Reg UI User")).closest("tr");
    await user.selectOptions(within(row).getByLabelText("Role for Reg UI User"), "Advocate");
    await user.click(within(row).getByRole("button", { name: "Approve" }));
    expect(await screen.findByText("User approved")).toBeInTheDocument();

    // Log out and sign in as the newly approved user
    await user.click(screen.getByRole("button", { name: "Log out" }));
    await screen.findByText("Sign in to your case desk");
    await user.type(screen.getByLabelText("Email"), uniqueEmail);
    await user.type(screen.getByLabelText("Password"), "RegPass@123");
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByText("OFFICE WORKSPACE")).toBeInTheDocument();
  });
});
