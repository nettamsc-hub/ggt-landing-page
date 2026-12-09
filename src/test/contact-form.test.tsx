import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Route } from "@/routes/contato";

vi.mock("@/components/site", () => ({
  SiteHeader: () => null,
  SiteFooter: () => null,
  PageHeading: () => null,
  pageHead: vi.fn(),
}));

const Contact = Route.options.component as React.ComponentType;

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function submitForm() {
  render(<Contact />);
  fireEvent.change(screen.getByLabelText("Nome"), { target: { value: "Maria" } });
  fireEvent.change(screen.getByLabelText("E-mail profissional"), {
    target: { value: "maria@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Seu desafio"), {
    target: { value: "Preciso de consultoria." },
  });
  fireEvent.click(screen.getByRole("button", { name: "Enviar mensagem" }));
}

describe("contact form", () => {
  it("posts the existing form fields and allows another submission after success", async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ ok: true }));
    vi.stubGlobal("fetch", fetchMock);
    submitForm();
    await screen.findByRole("status");
    expect(fetchMock).toHaveBeenCalledWith("/api/public/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nome: "Maria",
        email: "maria@example.com",
        empresa: "",
        interesse: "Estratégia e gestão",
        mensagem: "Preciso de consultoria.",
      }),
    });
    fireEvent.click(screen.getByRole("button", { name: "Enviar outra mensagem" }));
    expect(screen.getByLabelText("Nome")).toHaveValue("");
  });

  it("shows the database error and retains fields so the user can retry", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          Response.json(
            { error: "Não foi possível registrar sua mensagem. Tente novamente." },
            { status: 500 },
          ),
        ),
    );
    submitForm();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Não foi possível registrar sua mensagem. Tente novamente.",
    );
    expect(screen.getByLabelText("Nome")).toHaveValue("Maria");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("shows a connection error when the request fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    submitForm();
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Falha de conexão"));
    expect(screen.getByRole("button", { name: "Enviar mensagem" })).toBeEnabled();
  });
});
