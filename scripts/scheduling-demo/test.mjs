import { chromium } from "playwright";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
const b = await chromium.launch({ channel: "chrome", headless: true });
try {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(4000);
  const load = () =>
    p.goto(pathToFileURL(process.argv[2] || "scheduling-demo.html").href);
  const btn = (name) => p.getByRole("button", { name, exact: true }).first();
  const click = (name) => btn(name).click();
  const at = (s) => p.locator(s).first();
  const wait = async () => {
    await at(".sc-metrics b").waitFor();
    await p.waitForTimeout(350);
  };
  await load();
  await click("Open");
  await wait();
  console.log(await at(".sc-metrics").innerText());
  await click("Full screen");
  for (const width of [1440, 1280, 1024]) {
    await p.setViewportSize({ width, height: 900 });
    const box = await at(".sc-workspace .sc-scroll").evaluate((el) => [
      el.scrollWidth,
      el.clientWidth,
    ]);
    console.log(width, box);
    assert.ok(box[0] <= box[1] + 1);
  }
  await p.setViewportSize({ width: 1440, height: 900 });
  assert.equal(await p.locator(".sc-roster button").count(), 14);
  await at(".sc-roster button").hover();
  await at(".sc-highlight").waitFor();

  {
    const shift = at('[data-cell="1-OPEN-1"] .sc-name'),
      other = at('[data-cell="1-CLOSE-1"] .sc-name');
    const orig = await shift.innerText(),
      second = await other.innerText();
    await shift.click();
    await other.click();
    await wait();
    assert.equal(await shift.innerText(), second);
    await click("Undo");
    assert.equal(await shift.innerText(), orig);
    await shift.click();
    await p.keyboard.press("Escape");
    await click("Exit full screen");
    await at(".sc-options summary").click();
    await p.getByLabel("Generation mode").waitFor();
    await at(".sc-options summary").click();
  }

  {
    await click("Review 4 blockers");
    await click("Review target");
    await at("[data-request][open]").waitFor();
    await click("Board");
    await click("Review 4 blockers");
    await click("Find crew");
    await at(".sc-choice").waitFor();
    await click("Cancel");
    await at(".sc-options summary").click();
    await click("Generate preview");
    await wait();
    console.log(await at(".sc-metrics").innerText());
    await click("Apply to draft");
    await wait();
    console.log(await at(".sc-checks summary").innerText());
    await click("Finalize");
    await click("Confirm publication");
    await btn("Reopen").waitFor();
  }

  {
    await click("Weeks");
    await click("Practice schedule");
    await click("Start tour");
    await p
      .getByText(/Choose locations/)
      .first()
      .waitFor();
    for (let j = 1; j <= 7; j++) await click("Next step");
    await click("Finish tour");
    assert.equal(
      await p.getByRole("button", { name: "Save draft" }).count(),
      0,
    );
    await at(".sc-options summary").click();
    await p.getByLabel("Fill spare hours with support").check();
    await click("Generate preview");
    await click("Apply to draft");
    await wait();
    await click("Check practice");
    await click("Run practice check");
    await p.getByText("Practice check passed.").waitFor();
    p.once("dialog", (d) => d.accept());
    await click("Exit practice");
    await btn("Practice schedule").waitFor();
    assert.equal(await p.locator(".sc-line").count(), 2);
  }

  {
    await click("Nests");
    await click("Move Orange down");
    await p.waitForFunction(() =>
      document.querySelector(".sc-line")?.innerText.includes("Colonial"),
    );
    await click("Add nest");
    await p.locator("[name=name]").fill("Harbor");
    await click("Save nest");
    await p.getByText("Harbor", { exact: true }).first().waitFor();
    await click("Employees");
    await click("Add employee");
    await p.locator("[name=first]").fill("Wren");
    await p.locator("[name=last]").fill("Taylor");
    await p.locator("[name=nest5]").selectOption("1");
    await p.locator("[name=hours]").fill("24");
    await click("Save employee");
    const row = p.locator(".sc-line").filter({ hasText: "Wren Taylor" });
    await row.getByText("Edit").click();
    assert.equal(await p.locator("[name=nest5]").inputValue(), "1");
    await p.locator("[name=hours]").fill("32");
    await click("Save employee");
    await row.getByText(/32h/).waitFor();
    await click("Move Wren Taylor up");
    await btn("Move Wren Taylor down").waitFor();
    await click("Weeks");
    await click("Open");
    await wait();
    assert.equal(
      await p
        .locator(".sc-table")
        .first()
        .getByText(/Harbor/)
        .count(),
      0,
    );
    await click("Weeks");
    await p.getByLabel("Week starting").fill("2027-01-18");
    await click("Create draft");
    await wait();
    await at('[data-cell="1-OPEN-5"]').waitFor();
    await at('[data-cell="1-OPEN-5"] .sc-slot-target').click();
    await at(".sc-choice:enabled").filter({ hasText: "Wren" }).click();
    await click("Save draft");
    await click("Weeks");
    await click("Open");
    await p
      .locator('[data-cell="1-OPEN-5"]')
      .first()
      .getByText("Wren Taylor")
      .waitFor();
    console.log(
      "Reorder, create, edit, preferences, week isolation and save/reopen passed",
    );
  }

  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
