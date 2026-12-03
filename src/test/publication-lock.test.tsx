import { fireEvent, render, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Index } from "@/routes/index";

afterEach(cleanup);

describe("Publication contact lock", () => {
  it("does not expose the clinic phone in the page", () => {
    const { container } = render(<Index />);
    expect(container.textContent).not.toMatch(/9977[\s-]*8493|554199778493/);
  });

  it("disables every contact action without opening a destination", () => {
    const open = vi.spyOn(window, "open").mockImplementation(() => null);
    const { container } = render(<Index />);
    const contacts = Array.from(container.querySelectorAll<HTMLButtonElement>("button.site-button-gold"));
    expect(contacts.length).toBeGreaterThan(10);
    for (const contact of contacts) {
      expect(contact.disabled).toBe(true);
      fireEvent.click(contact);
    }
    expect(open).not.toHaveBeenCalled();
    open.mockRestore();
  });

  it("allows only same-page link destinations, each pointing to an existing section", () => {
    const { container } = render(<Index />);
    const links = Array.from(container.querySelectorAll<HTMLAnchorElement>("a[href]"));
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      const destination = link.getAttribute("href") ?? "";
      expect(destination.startsWith("#")).toBe(true);
      expect(container.querySelector(destination)).not.toBeNull();
    }
  });

  it("prevents map interaction and external map navigation", () => {
    const { container } = render(<Index />);
    const maps = Array.from(container.querySelectorAll<HTMLIFrameElement>("iframe"));
    expect(maps).toHaveLength(3);
    for (const map of maps) {
      expect(map.tabIndex).toBe(-1);
      expect(map.closest("[inert]")).not.toBeNull();
    }
    expect(container.querySelectorAll(".tc-map-footer a[href]")).toHaveLength(0);
  });

  it("does not offer a floating contact action", () => {
    const { container } = render(<Index />);
    expect(container.querySelector(".tc-whatsapp-float")).toBeNull();
  });
});