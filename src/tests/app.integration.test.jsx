/**
 * Integration tests: render the real React app and talk to the real FastAPI backend.
 * Start the backend first (seeded database) and set VITE_API_URL if it is not on localhost:8000.
 */
import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "../App.jsx";

const ui = () => render(<MemoryRouter initialEntries={["/"]}><App /></MemoryRouter>);
const nav = (name) => screen.getByRole("link", { name: new RegExp(name) });
const stat = async (label) => (await screen.findByText(label)).closest("button");

describe("Lex & Marx case desk with live backend", () => {
  it("protects pages, rejects a wrong password, then logs in", async () => {
    const user = userEvent.setup();
    ui();
    await screen.findByText("Sign in to your case desk");
    await user.type(screen.getByLabelText("Email"), "admin@lexandmarx.in");
    await user.type(screen.getByLabelText("Password"), "wrong-password");
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Incorrect email or password");
    await user.clear(screen.getByLabelText("Password"));
    await user.type(screen.getByLabelText("Password"), "ChangeMe@123");
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByText("Your practice, in view.")).toBeInTheDocument();
  });

  it("shows dashboard numbers from the database", async () => {
    ui();
    expect(await stat("Office cases")).toHaveTextContent("38");
    expect(await stat("Active matters")).toHaveTextContent("38");
    expect(await stat("Upcoming hearings")).toHaveTextContent("1");
    expect(await stat("Need a date review")).toHaveTextContent("37");
    expect(await screen.findByText("DVC.108/2024")).toBeInTheDocument();
    expect(screen.getByText("Not connected")).toBeInTheDocument();
  });

  it("searches the case register through the API", async () => {
    const user = userEvent.setup();
    ui();
    await user.click(await screen.findByRole("link", { name: /Case register/ }));
    await screen.findByText("DVC.108/2024");
    await user.type(screen.getByPlaceholderText(/Search case no/), "O.S.42");
    await waitFor(() => expect(screen.queryByText("DVC.108/2024")).not.toBeInTheDocument());
    expect(screen.getByText("O.S.42/2024")).toBeInTheDocument();
  });

  it("adds a case, updates the sidebar count, then deletes it", async () => {
    const user = userEvent.setup();
    vi.spyOn(window, "confirm").mockReturnValue(true);
    ui();
    await user.click(await screen.findByRole("link", { name: /Case register/ }));
    await user.click(await screen.findByRole("button", { name: "Add case" }));
    const dialog = await screen.findByRole("dialog");
    await user.type(within(dialog).getByLabelText(/Case number/), "7777/2026");
    await user.type(within(dialog).getByLabelText(/Parties/), "UI Test Petitioner v. UI Test Respondent");
    await user.click(within(dialog).getByRole("button", { name: "Add case" }));
    expect(await screen.findByText("Case added to the register")).toBeInTheDocument();
    expect(await screen.findByText("39")).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText(/Search case no/), "7777/2026");
    await user.click(await screen.findByText("O.S.7777/2026"));
    expect(await screen.findByText("UI Test Petitioner v. UI Test Respondent")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Delete/ }));
    expect(await screen.findByText("Case deleted")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("link", { name: /Case register/ })).toHaveTextContent("38"));
  });

  it("creates a task and a client", async () => {
    const user = userEvent.setup();
    ui();
    await user.click(await screen.findByRole("link", { name: /Tasks/ }));
    await screen.findByText("Draft counter affidavit");
    await user.click(screen.getByRole("button", { name: "Add task" }));
    let dialog = await screen.findByRole("dialog");
    await user.type(within(dialog).getByLabelText(/Task \*/), "Task created from the UI");
    await user.click(within(dialog).getByRole("button", { name: "Add task" }));
    expect(await screen.findByText("Task created from the UI")).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: /Clients/ }));
    await screen.findByText("Balaji Traders");
    await user.click(screen.getByRole("button", { name: "Add client" }));
    dialog = await screen.findByRole("dialog");
    await user.type(within(dialog).getByLabelText(/Name/), "UI Test Client");
    await user.click(within(dialog).getByRole("button", { name: "Save" }));
    expect(await screen.findByText("UI Test Client")).toBeInTheDocument();
  });

  it("loads hearing diary, notices, monitoring, connections and access pages", async () => {
    const user = userEvent.setup();
    ui();
    await user.click(await screen.findByRole("link", { name: /Hearing diary/ }));
    expect(await screen.findByText(/Needs date review \(38\)/)).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: /Court notices/ }));
    expect(await screen.findByText("Interim order uploaded")).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: /High Court watch/ }));
    expect(await screen.findByText(/Watchlist \(3\)/)).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: /Court monitoring/ }));
    expect(await screen.findByText("Mahila Court, Egmore")).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: /Court intelligence/ }));
    expect(await screen.findByText("Hon'ble Justice A. Raman")).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: /Connections/ }));
    expect(await screen.findByText("Madras High Court website")).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: /Account access/ }));
    expect(await screen.findByText("priya@lexandmarx.in")).toBeInTheDocument();
  });

  it("logs out and returns to the sign-in page", async () => {
    const user = userEvent.setup();
    ui();
    await user.click(await screen.findByRole("button", { name: "Log out" }));
    expect(await screen.findByText("Sign in to your case desk")).toBeInTheDocument();
  });
});
