import axe from "axe-core";

export async function expectNoA11yViolations(element: Element) {
  const target = element.isConnected ? element : document.body.appendChild(element);
  const results = await axe.run(target, {
    rules: {
      // happy-dom cannot compute painted colors or a full page landmark structure.
      "color-contrast": { enabled: false },
      region: { enabled: false },
    },
  });

  const violations = results.violations.map(
    (violation) =>
      `${violation.id}: ${violation.help} → ${violation.nodes
        .map((node) => node.target.join(" "))
        .join(", ")}`
  );

  if (violations.length) {
    throw new Error(`Accessibility violations:\n${violations.join("\n")}`);
  }

  return results;
}
