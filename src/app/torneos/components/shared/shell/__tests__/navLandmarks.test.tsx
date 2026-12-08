import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import TorneosMobileNav from "../../TorneosMobileNav";
import TorneosSidebar from "../Sidebar";

vi.mock("next/navigation", () => ({
  usePathname: () => "/torneos/lista",
  useRouter: () => ({ push: () => undefined }),
}));

function navLabels(markup: string): string[] {
  return [...markup.matchAll(/<nav[^>]*aria-label="([^"]*)"/g)].map(([, label]) => label);
}

const sidebarProps = {
  categorias: [],
  isCollapsed: false,
  onToggle: () => undefined,
  userName: "Organizador",
  onLogout: () => undefined,
  onDeleteAccount: () => undefined,
};

describe("navigation landmarks", () => {
  it("names the drawer navigation apart from the bottom navigation it opens over", () => {
    const drawer = renderToStaticMarkup(createElement(TorneosSidebar, { ...sidebarProps, isMobileDrawer: true }));
    const bottom = renderToStaticMarkup(createElement(TorneosMobileNav, { pathname: "/torneos/lista", onMore: () => undefined }));
    const labels = [...navLabels(drawer), ...navLabels(bottom)];

    expect(labels).toHaveLength(2);
    expect(new Set(labels).size).toBe(2);
  });
});
