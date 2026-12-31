import { expect, test } from "../fixtures";
import { createItem, openFirstList } from "../helpers/items";
import { EditItemPage } from "../pageObjects/edit-item.page";

test("create, edit and remove an item's brand", async ({ page }) => {
    const listPage = await openFirstList(page);
    await createItem(listPage, { name: "Castle", brand: "  Lego  " });
    const item = await listPage.getItemAt(0);
    await item.assertBrand("Lego");
    await item.assertQuantityNotOnCard();

    for (const brand of ["Playmobil", ""]) {
        const editPage = await item.edit();
        await editPage.getForm().then((f) => f.fillBrand(brand));
        await editPage.save();
        await listPage.waitForNavigate();
        await (brand ? item.assertBrand(brand) : item.assertNoBrand());
    }

    // Saving an item without a brand again, and adding one back
    let editPage = await item.edit();
    await editPage.getForm().then((f) => f.assertBrand(""));
    await editPage.save();
    await listPage.waitForNavigate();
    await item.assertNoBrand();
    editPage = await item.edit();
    await editPage.getForm().then((f) => f.fillBrand("Lego"));
    await editPage.save();
    await listPage.waitForNavigate();
    await item.assertBrand("Lego");
});

test("brand is filled in from the product link and suggested later", async ({ page }) => {
    const listPage = await openFirstList(page);
    await page.route("**/api/product?**", (route) =>
        route.fulfill({ json: { name: "Castle", brand: "Lego", url: "https://example.com/castle" } })
    );
    const createItemPage = await listPage.createItem();
    const form = await createItemPage.getForm();
    await form.assertSuggestedBrands();
    await page.getByLabel("Item URL").fill("https://example.com/castle");
    await page.getByLabel("Item Name").focus();
    await form.assertBrand("Lego");
    await createItemPage.submit();
    await listPage.waitForNavigate();
    await listPage.getItemAt(0).then((item) => item.assertBrand("Lego"));

    await createItem(listPage, { name: "Ship", brand: "LEGO" });
    await createItem(listPage, { name: "Pan", brand: "Tefal" });
    await listPage
        .createItem()
        .then((p) => p.getForm())
        .then((f) => expect(async () => f.assertSuggestedBrands("LEGO", "Tefal")).toPass());
});

test("create and add another starts without a brand", async ({ page }) => {
    const listPage = await openFirstList(page);
    const createItemPage = await listPage.createItem();
    const form = await createItemPage.getForm();
    await form.fillName("Castle");
    await form.fillBrand("Lego");
    await createItemPage.createAndStay();
    await form.assertBrand("");
});

test("group by brand", async ({ page }) => {
    const listPage = await openFirstList(page);
    await createItem(listPage, { name: "Socks" });
    await expect(page.getByTestId("group-by")).toHaveCount(0);
    await createItem(listPage, { name: "Pan", brand: "Tefal", tags: ["Kitchen"] });
    await createItem(listPage, { name: "Castle", brand: "Lego", tags: ["Toys"] });
    await createItem(listPage, { name: "Spoon", brand: "tefal", tags: ["Kitchen"] });
    await createItem(listPage, { name: "Ship", brand: "LEGO", tags: ["Toys"] });

    const groups = { Lego: ["Castle", "Ship"], Tefal: ["Pan", "Spoon"], "No brand": ["Socks"] };
    await listPage.groupBy("Brand");
    await listPage.assertGroups(groups);
    await listPage.assertReorderEnabled(false);

    // Survives a reload and editing an item
    await page.reload();
    await listPage.assertGroups(groups);
    await listPage.getItemAt(0).then((item) => item.edit());
    await new EditItemPage(page).save();
    await listPage.at();
    await listPage.assertGroups(groups);

    // Works with the tag filter and search, which also covers brands
    await listPage.filterTags("Kitchen");
    await listPage.assertGroups({ Tefal: ["Pan", "Spoon"] });
    await listPage.filterTags("Kitchen");
    await listPage.search("lego");
    await listPage.assertGroups({ Lego: ["Castle", "Ship"] });
    await listPage.search("");

    await listPage.groupBy("None");
    await listPage.assertItemNames("Socks", "Pan", "Castle", "Spoon", "Ship");
    await listPage.assertReorderEnabled(true);
});
