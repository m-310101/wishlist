import type { Page } from "@playwright/test";
import { expect, test } from "../fixtures";
import { UserMenu } from "../modules/user-menu";
import { EditItemPage } from "../pageObjects/edit-item.page";
import { ListPage } from "../pageObjects/list.page";
import { ListsPage } from "../pageObjects/lists.page";

const openFirstList = async (page: Page) => {
    const listsPage = new ListsPage(page);
    await listsPage.goto();
    return listsPage.getListAt(0).then((list) => list.click());
};

const createItem = async (listPage: ListPage, name: string, ...tags: string[]) => {
    const createItemPage = await listPage.createItem();
    await createItemPage
        .getForm()
        .then((f) => f.fillName(name))
        .then((f) => f.addTags(...tags));
    await createItemPage.submit();
    await listPage.waitForNavigate();
};

test("create and edit an item's tags", async ({ page }) => {
    const listPage = await openFirstList(page);
    const createItemPage = await listPage.createItem();
    const form = await createItemPage.getForm();
    await form.fillName("Novel");
    // Tags differing only by case or spacing are the same, and a comma also finishes a tag
    await form.addTags("Books", " books ", "Rainy  days");
    await form.typeTag("Gifts,");
    await form.assertTags("Books", "Rainy days", "Gifts");
    // A tag that is still being typed isn't lost when saving
    await form.typeTag("Cosy");
    await createItemPage.create();

    await listPage.at();
    const item = await listPage.getItemAt(0);
    await item.assertTags("Books", "Cosy", "Gifts", "Rainy days");

    let editPage = await item.edit();
    let editForm = await editPage.getForm();
    await editForm.assertTags("Books", "Cosy", "Gifts", "Rainy days");
    await editForm.removeTag("Gifts");
    await editForm.addTags("Paper");
    await editPage.save();
    await listPage.at();
    await item.assertTags("Books", "Cosy", "Paper", "Rainy days");

    // Removing every tag
    editPage = await item.edit();
    editForm = await editPage.getForm();
    for (const tag of ["Books", "Cosy", "Paper", "Rainy days"]) {
        await editForm.removeTag(tag);
    }
    await editPage.save();
    await listPage.at();
    await item.assertNoTags();
});

test("tag field keeps up with fast typing", async ({ page }) => {
    const listPage = await openFirstList(page);
    const form = await listPage.createItem().then((p) => p.getForm());
    await form.fillName("Novel");
    await form.typeTag("One,Two,Three,");
    await form.addTags("Four", "Five", "Six");
    await form.assertTags("One", "Two", "Three", "Four", "Five", "Six");
});

test("suggests tags already used", async ({ page }) => {
    const listPage = await openFirstList(page);
    await createItem(listPage, "Novel", "Books", "Paper");

    const createItemPage = await listPage.createItem();
    const form = await createItemPage.getForm();
    await form.assertSuggestedTags("Books", "Paper");
    await form.typeTag("bo");
    await form.assertSuggestedTags("Books");
    // The partly typed text must not become a tag of its own
    await form.pickSuggestedTag("Books");
    await form.assertTags("Books");
    await form.assertSuggestedTags("Paper");

    // The existing spelling is reused
    await form.fillName("Atlas");
    await form.addTags("PAPER");
    await createItemPage.create();
    await listPage.at();
    await listPage.getItemAt(1).then((item) => item.assertTags("Books", "Paper"));
});

test("create and add another starts without tags", async ({ page }) => {
    const listPage = await openFirstList(page);
    const createItemPage = await listPage.createItem();
    const form = await createItemPage.getForm();
    await form.fillName("Novel");
    await form.addTags("Books");
    await createItemPage.createAndStay();
    await form.assertTags();
    await form.fillName("Pan");
    await createItemPage.create();
    await listPage.at();
    await listPage.assertItemNames("Novel", "Pan");
    await listPage.getItemAt(0).then((item) => item.assertTags("Books"));
    await listPage.getItemAt(1).then((item) => item.assertNoTags());
});

test("filter by tags", async ({ page }) => {
    const listPage = await openFirstList(page);
    await createItem(listPage, "Novel", "Books");
    await createItem(listPage, "Pan", "Kitchen");
    await createItem(listPage, "Cookbook", "Books", "Kitchen");
    await createItem(listPage, "Socks");
    await listPage.assertReorderEnabled(true);

    await listPage.filterTags("Books");
    await listPage.assertItemNames("Novel", "Cookbook");
    await listPage.assertReorderEnabled(false);

    // Survives a reload, opening an item and editing an item
    await page.reload();
    await listPage.assertItemNames("Novel", "Cookbook");
    await listPage.getItemAt(0).then((item) => item.open());
    await expect(page).toHaveURL(/item-id=/);
    await page.getByRole("dialog").getByRole("button", { name: "Close" }).click();
    await expect(page).not.toHaveURL(/item-id=/);
    await listPage.assertItemNames("Novel", "Cookbook");
    await listPage.getItemAt(0).then((item) => item.edit());
    await new EditItemPage(page).save();
    await listPage.at();
    await listPage.assertItemNames("Novel", "Cookbook");

    // Any of the selected tags
    await listPage.filterTags("Kitchen");
    await listPage.assertItemNames("Novel", "Pan", "Cookbook");

    // Unticking every tag shows everything again
    await listPage.filterTags("Books", "Kitchen");
    await listPage.assertItemNames("Novel", "Pan", "Cookbook", "Socks");
    await listPage.assertReorderEnabled(true);
});

test("search names and tags", async ({ page }) => {
    const listPage = await openFirstList(page);
    await createItem(listPage, "Café novel", "Books");
    await createItem(listPage, "Pan", "Kitchen");
    await createItem(listPage, "Cookbook", "Kitchen", "Books");

    await listPage.search("cafe");
    await listPage.assertItemNames("Café novel");
    await listPage.assertReorderEnabled(false);
    await listPage.search("KITCH");
    await listPage.assertItemNames("Pan", "Cookbook");
    await listPage.search("kitchen cook");
    await listPage.assertItemNames("Cookbook");
    await listPage.search("nothing like this");
    await expect(page.getByTestId("no-matches")).toBeVisible();
    await listPage.search("");
    await listPage.assertItemNames("Café novel", "Pan", "Cookbook");
    await listPage.assertReorderEnabled(true);

    // Combined with the tag filter
    await listPage.filterTags("Books");
    await listPage.search("pan");
    await expect(page.getByTestId("no-matches")).toBeVisible();
});

test("public lists show and filter tags", async ({ page, anonymousPage, userData }) => {
    const listPage = await openFirstList(page);
    await createItem(listPage, "Novel", "Books");
    await createItem(listPage, "Pan", "Kitchen");
    await new UserMenu(page).manageGroup().then((p) => p.allowPublicLists());
    await listPage
        .goto()
        .then(() => listPage.manage())
        .then((mp) => mp.makePublic());

    await anonymousPage.goto(listPage.getUrl());
    const publicPage = await new ListPage(anonymousPage, { name: `${userData.name}'s Wishes` }).at();
    await publicPage.getItemAt(0).then((item) => item.assertTags("Books"));
    await publicPage.filterTags("Kitchen");
    await publicPage.assertItemNames("Pan");
});

test("tag changes reach other viewers live", async ({ page, additionalPage, userData }) => {
    const listPage = await openFirstList(page);
    await createItem(listPage, "Novel", "Books");
    await createItem(listPage, "Pan", "Kitchen");

    const viewerPage = new ListPage(additionalPage, { id: listPage.getId(), name: `${userData.name}'s Wishes` });
    await additionalPage.goto(listPage.getUrl());
    await viewerPage.at();
    await viewerPage.filterTags("Books");
    await viewerPage.assertItemNames("Novel");

    const editPage = await listPage.getItemAt(1).then((item) => item.edit());
    await editPage.getForm().then((f) => f.addTags("Books"));
    await editPage.save();
    await listPage.at();
    await viewerPage.assertItemNames("Novel", "Pan");
});

test("suggestions never reveal tags other people used", async ({ page, additionalPage, userData }) => {
    const listPage = await openFirstList(page);
    await createItem(listPage, "Novel", "Private");

    const otherPage = new ListPage(additionalPage, { id: listPage.getId(), name: `${userData.name}'s Wishes` });
    await additionalPage.goto(listPage.getUrl());
    await otherPage.at();
    await otherPage.createItem().then((p) => p.at());
    await expect(additionalPage.getByTestId("tag-suggestions")).toHaveCount(0);
});
