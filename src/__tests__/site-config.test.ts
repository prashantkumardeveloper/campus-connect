import { describe, expect, it } from "vitest";
import { siteConfig } from "@/config/site";

describe("Centralized Site Configuration", () => {
  it("exposes exact CampusConnect branding and developer contact details", () => {
    expect(siteConfig.name).toBe("CampusConnect");
    expect(siteConfig.developerName).toBe("Prashant Kumar");
    expect(siteConfig.supportEmail).toBe("developer.prashant.kumar@gmail.com");
    expect(siteConfig.supportPhone).toBe("+91 8102985206");
    expect(siteConfig.emailUrl).toBe("mailto:developer.prashant.kumar@gmail.com");
    expect(siteConfig.phoneUrl).toBe("tel:+918102985206");
  });
});
