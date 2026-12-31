import type { Page } from "@playwright/test";
import type { ListPage } from "../pageObjects/list.page";
import { ListsPage } from "../pageObjects/lists.page";

interface ItemData {
    name: string;
    brand?: string;
    tags?: string[];
}

export const openFirstList = async (page: Page) => {
    const listsPage = new ListsPage(page);
    await listsPage.goto();
    return listsPage.getListAt(0).then((list) => list.click());
};

export const createItem = async (listPage: ListPage, { name, brand, tags = [] }: ItemData) => {
    const createItemPage = await listPage.createItem();
    const form = await createItemPage.getForm();
    await form.fillName(name);
    if (brand) await form.fillBrand(brand);
    await form.addTags(...tags);
    await createItemPage.submit();
    await listPage.waitForNavigate();
};
