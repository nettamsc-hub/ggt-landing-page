import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup } from "@testing-library/react";
import type { AnchorHTMLAttributes } from "react";
import { SiteHeader } from "@/components/site";
import { SolutionCards } from "@/components/content-cards";
import { solutions } from "@/lib/ggt-content";

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    params,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & {
    to: string;
    params?: { slug: string };
  }) => <a {...props} href={to.replace("$slug", params?.slug ?? "")} />,
}));

afterEach(cleanup);

describe("Solution navigation", () => {
  it("links each complete card to its solution", () => {
    render(<SolutionCards />);
    for (const solution of solutions) {
      expect(screen.getByRole("link", { name: new RegExp(solution.title) })).toHaveAttribute(
        "href",
        `/solucoes/${solution.slug}`,
      );
    }
    expect(screen.getAllByRole("link")).toHaveLength(6);
  });

  it.each([false, true])(
    "opens the solution menu with the keyboard (mobile: %s)",
    async (mobile) => {
      render(<SiteHeader />);
      if (mobile) fireEvent.click(screen.getByRole("button", { name: "Abrir menu" }));
      const nav = screen.getByRole("navigation", { name: mobile ? "Menu móvel" : "Principal" });
      const trigger = within(nav).getByRole("button", { name: "Nossas soluções" });
      fireEvent.keyDown(trigger, { key: "Enter" });
      const menu = await screen.findByRole("menu");
      expect(trigger).toHaveAttribute("aria-expanded", "true");
      for (const solution of solutions) {
        expect(within(menu).getByRole("menuitem", { name: solution.title })).toHaveAttribute(
          "href",
          `/solucoes/${solution.slug}`,
        );
      }
      if (mobile) {
        fireEvent.click(within(menu).getByRole("menuitem", { name: "Business Partner" }));
        expect(screen.queryByRole("navigation", { name: "Menu móvel" })).not.toBeInTheDocument();
      } else {
        fireEvent.keyDown(menu, { key: "Escape" });
        expect(screen.queryByRole("menu")).not.toBeInTheDocument();
      }
    },
  );
});
