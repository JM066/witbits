import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SignUp from "./SignUp";
import { server, http, HttpResponse } from "@/test/mocks/server";
import { renderWithProviders } from "@/test/renderWithProviders";

const anonymousSession = {
  access_token: "token",
  refresh_token: "refresh",
  token_type: "bearer",
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  user: { id: "anon-user", aud: "authenticated", is_anonymous: true },
};

describe("SignUp", () => {
  it("emails a code to the anonymous user and asks for it", async () => {
    let emailSentTo: unknown;
    server.use(
      http.post("http://supabase.test/auth/v1/signup", () =>
        HttpResponse.json(anonymousSession),
      ),
      http.put("http://supabase.test/auth/v1/user", async ({ request }) => {
        emailSentTo = ((await request.json()) as { email: string }).email;
        return HttpResponse.json(anonymousSession.user);
      }),
    );
    const user = userEvent.setup();
    renderWithProviders(<SignUp />);

    await user.type(screen.getByLabelText("Email"), "mina@example.com");
    await user.type(screen.getByLabelText("Password"), "secret123");
    await user.type(screen.getByLabelText("Confirm password"), "secret123");
    await user.click(screen.getByRole("button", { name: "Sign up" }));

    expect(await screen.findByLabelText("Code")).toBeInTheDocument();
    expect(emailSentTo).toBe("mina@example.com");
  });
});
