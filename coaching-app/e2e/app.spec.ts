import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const errors: string[] = [];
test.beforeEach(async ({ page }) => {
  errors.length = 0;
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("dialog", (d) => d.accept());
});
test.afterEach(() => expect(errors).toEqual([]));

const withDemo = async (page: Page) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Mit Beispieldaten ausprobieren" }).click();
};

const routes = ["", "profile", "cv", "letter", "applications", "interview", "offer", "settings"];

test("every screen is accessible and fits the viewport", async ({ page }) => {
  await withDemo(page);
  for (const route of routes) {
    await page.goto(`/#/${route}`);
    await expect(page.locator("main h1")).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${route}: ${v.id} ${v.nodes[0]?.html}`)).toEqual([]);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow, `horizontal overflow on /${route}`).toBeLessThanOrEqual(0);
  }
});

test("all three home layouts work and the choice survives a reload", async ({ page }) => {
  await withDemo(page);
  for (const [name, marker] of [["Cockpit", "Arbeitsbemühungen diesen Monat"], ["Ein Schritt", "Heute nur ein Schritt"], ["Weg", "Als Nächstes"]]) {
    await page.getByRole("radio", { name }).check();
    await expect(page.getByRole("heading", { name: new RegExp(marker!) })).toBeVisible();
    expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => `${name}: ${v.id}`)).toEqual([]);
  }
  await page.getByRole("radio", { name: "Cockpit" }).check();
  await page.reload();
  await expect(page.getByRole("radio", { name: "Cockpit" })).toBeChecked();
});

test("a new application counts towards the monthly record", async ({ page }) => {
  await page.goto("/#/applications");
  await page.getByRole("button", { name: "Stelle erfassen" }).click();
  await page.getByLabel("Funktion").fill("Projektleiter");
  await page.getByLabel("Firma").fill("Muster AG");
  await page.getByLabel("Status", { exact: true }).selectOption("applied");
  await page.getByRole("button", { name: "Speichern", exact: true }).click();
  await expect(page.getByText(/: 1 \/ 10\./)).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "CSV" }).click();
  expect((await download).suggestedFilename()).toMatch(/^arbeitsbemuehungen-\d{4}-\d{2}\.csv$/);
});

test("CV text appears in the preview and the language switches", async ({ page }) => {
  await page.goto("/#/cv");
  await page.getByLabel("Vorname").fill("Sam");
  await page.getByLabel("Nachname").fill("Beispiel");
  await expect(page.getByRole("region", { name: "Vorschau Lebenslauf" })).toContainText("Sam BEISPIEL");
  await page.getByRole("button", { name: "English" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "CV" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en-CH");
});

test("unreadable stored data is kept until the person decides", async ({ page }) => {
  await page.addInitScript(() => sessionStorage.getItem("seeded") || (localStorage.setItem("coaching-app/v1", "{broken"), sessionStorage.setItem("seeded", "1")));
  await page.goto("/#/profile");
  await expect(page.getByRole("alert")).toContainText("nicht lesbar");
  await page.getByLabel("Pensum").fill("80 %");
  expect(await page.evaluate(() => localStorage.getItem("coaching-app/v1"))).toBe("{broken");
  await page.getByRole("button", { name: "Neu beginnen" }).click();
  await expect(page.getByRole("alert")).toHaveCount(0);
});

test("a CV template is chosen from previews and keeps the text", async ({ page }) => {
  await withDemo(page);
  await page.goto("/#/cv");
  const preview = page.getByRole("region", { name: "Vorschau Lebenslauf" });
  for (const name of ["Schweiz modern, zwei Spalten", "Eine Spalte für Online-Portale", "Führungsprofil", "International (UK/US)", "Neuorientierung", "Berufseinstieg, eine Seite"]) {
    await page.getByRole("radio", { name }).check();
    await expect(preview).toContainText("Anna MUSTER");
    await expect(preview).toContainText("Senkte die Fluktuation");
    expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => `${name}: ${v.id} ${v.nodes[0]?.html}`)).toEqual([]);
  }
  await page.reload();
  await expect(page.getByRole("radio", { name: "Berufseinstieg, eine Seite" })).toBeChecked();
});

test("a suggestion leads to its sentence and goes away when fixed or dismissed", async ({ page }) => {
  await withDemo(page);
  await page.goto("/#/cv");
  const preview = page.getByRole("region", { name: "Vorschau Lebenslauf" });
  const duty = "Verantwortlich für die Lohnadministration";
  await expect(preview.locator("mark", { hasText: duty })).toBeVisible();
  await page.locator(".checks summary").click();
  await page.getByRole("button", { name: `Zur Stelle: ${duty}` }).click();
  const field = page.locator("#cv-j2-bullets");
  await expect(field).toBeFocused();
  await field.fill("Rechnete monatlich 180 Löhne ab\nFührte Bewerbungsgespräche mit Lernenden");
  await expect(preview.locator("mark")).toHaveCount(0);
  await page.getByRole("button", { name: /^Passt so: Vor dieser Stelle/ }).click();
  await expect(page.getByText("Keine offenen Hinweise")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Keine offenen Hinweise")).toBeVisible();
});
