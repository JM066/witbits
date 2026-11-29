import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Login from "./Login";
import { server, http, HttpResponse } from "@/test/mocks/server";
import { renderWithProviders } from "@/test/renderWithProviders";

describe("Login", () => {
  it("shows an error when the credentials are wrong", async () => {
    server.use(
      http.post("http://supabase.test/auth/v1/token", () =>
        HttpResponse.json(
          { code: "invalid_credentials", msg: "Invalid login credentials" },
          {
            status: 400,
            // Real responses carry this; without it supabase-js ignores `code`.
            headers: { "x-supabase-api-version": "2024-01-01" },
          },
        ),
      ),
    );
    const user = userEvent.setup();
    renderWithProviders(<Login />);

    await user.type(screen.getByLabelText("Email"), "mina@example.com");
    await user.type(screen.getByLabelText("Password"), "wrong-password");
    await user.click(screen.getByRole("button", { name: "Log in" }));

    expect(
      await screen.findByText("Wrong email or password."),
    ).toBeInTheDocument();
  });
});
