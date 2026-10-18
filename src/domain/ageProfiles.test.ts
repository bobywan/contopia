import { AGE_PROFILES } from "./ageProfiles";

describe("AGE_PROFILES", () => {
  const profiles = Object.values(AGE_PROFILES);

  it("keys each profile by its own age band", () => {
    for (const [band, profile] of Object.entries(AGE_PROFILES)) expect(profile.ageBand).toBe(band);
  });

  it("has coherent step bounds and at least one riddle kind", () => {
    for (const profile of profiles) {
      expect(profile.minSteps).toBeGreaterThanOrEqual(2);
      expect(profile.minSteps).toBeLessThanOrEqual(profile.maxSteps);
      expect(profile.allowedRiddleKinds.length).toBeGreaterThan(0);
    }
  });

  it("grows text budgets with age", () => {
    const [young, middle, older] = [
      AGE_PROFILES.age4to6,
      AGE_PROFILES.age7to9,
      AGE_PROFILES.age10plus,
    ];
    for (const key of [
      "pitchMaxWords",
      "riddleMaxWords",
      "hintMaxWords",
      "conclusionMaxWords",
    ] as const) {
      expect(young[key]).toBeLessThan(middle[key]);
      expect(middle[key]).toBeLessThan(older[key]);
    }
  });
});
