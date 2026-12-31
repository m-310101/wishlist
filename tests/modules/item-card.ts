import { expect, type Locator } from "@playwright/test";
import { EditItemPage } from "../pageObjects/edit-item.page";
import { Modal } from "./modal";
import { Toast } from "./toast";
import { DeleteItemModal } from "./delete-item-modal";
import { ClaimItemModal } from "./claim-item-modal";

export class ItemCard {
    private readonly card: Locator;
    private readonly name: Locator;
    private readonly image: Locator;
    private readonly price: Locator;
    private readonly quantity: Locator;
    private readonly addedBy: Locator;
    private readonly brand: Locator;
    private readonly tags: Locator;
    private readonly notes: Locator;
    private readonly editButton: Locator;
    private readonly deleteButton: Locator;
    private readonly approveButton: Locator;
    private readonly denyButton: Locator;
    private readonly claimButton: Locator;
    private readonly unclaimButton: Locator;

    constructor(card: Locator) {
        this.card = card;
        this.name = card.getByTestId("name");
        this.image = card.getByTestId("image");
        this.price = card.getByTestId("price");
        this.quantity = card.getByTestId("quantity");
        this.addedBy = card.getByTestId("added-by");
        this.brand = card.getByTestId("brand");
        this.tags = card.getByTestId("tags").getByRole("listitem");
        this.notes = card.getByTestId("notes");
        this.editButton = card.getByRole("button", { name: "Edit" });
        this.deleteButton = card.getByRole("button", { name: "Delete" });
        this.approveButton = card.getByRole("button", { name: "Approve" });
        this.denyButton = card.getByRole("button", { name: "Deny" });
        this.claimButton = card.getByRole("button", { name: "Claim", exact: true });
        this.unclaimButton = card.getByRole("button", { name: "Unclaim", exact: true });
    }

    async assertDefaultImage() {
        await expect(this.image).toHaveAccessibleName("default item image");
        return this;
    }

    async assertHasLink() {
        await expect(this.name).toHaveRole("link");
        return this;
    }

    async assertNoLink() {
        await expect(this.name).not.toHaveRole("link");
        return this;
    }

    async assertName(name: string) {
        await expect(this.name).toHaveText(name);
        return this;
    }

    async assertHasImage() {
        await expect(this.image).toHaveAttribute("src");
        return this;
    }

    async assertPrice(price: string) {
        await expect(this.price).toHaveText(price);
        return this;
    }

    async assertNoPrice() {
        await expect(this.price).not.toBeVisible({ timeout: 100 });
        return this;
    }

    async assertQuantityNotOnCard() {
        await expect(this.quantity).toHaveCount(0);
        return this;
    }

    /** Quantities are only shown in the item's details, so open them for the assertion and close them again. */
    private async inDetails(assertion: (details: Locator) => Promise<void>) {
        // Not the name, which can be a link to the product
        await this.addedBy.click();
        const details = this.card.page().getByRole("dialog");
        await expect(details.getByTestId("quantity")).toBeVisible();
        await assertion(details);
        await details.getByRole("button", { name: "Close" }).click();
        await expect(details).toHaveCount(0);
        await expect(this.card.page()).not.toHaveURL(/item-id=/);
        return this;
    }

    async assertNoQuantity() {
        return this.inDetails((details) => expect(details.getByTestId("quantity-desired")).toHaveText("No limit"));
    }

    async assertDesiredQuantity(quantity: number) {
        return this.inDetails((details) =>
            expect(details.getByTestId("quantity-desired")).toHaveText(`${quantity} desired`)
        );
    }

    async assertClaimedQuantity(quantity: number) {
        return this.inDetails((details) =>
            expect(details.getByTestId("quantity-claimed")).toHaveText(`${quantity} claimed`)
        );
    }

    async assertClaimedQuantityHidden() {
        return this.inDetails((details) => expect(details.getByTestId("quantity-claimed")).toHaveCount(0));
    }

    async assertAddedBy(addedBy: string) {
        await expect(this.addedBy).toHaveText(`Added by ${addedBy}`);
        return this;
    }

    async assertBrand(brand: string) {
        await expect(this.brand).toHaveText(brand);
        return this;
    }

    async assertNoBrand() {
        await expect(this.brand).toHaveCount(0);
        return this;
    }

    async assertTags(...tags: string[]) {
        await expect(this.tags).toHaveText(tags);
        return this;
    }

    async assertNoTags() {
        await expect(this.tags).toHaveCount(0);
        return this;
    }

    async open() {
        await this.name.click();
    }

    async assertNotes(notes: string) {
        await expect(this.notes).toHaveText(notes);
        return this;
    }

    async assertNoNotes() {
        await expect(this.notes).not.toBeVisible({ timeout: 100 });
        return this;
    }

    async assertDeleteButtonHidden() {
        await expect(this.deleteButton).not.toBeVisible();
        return this;
    }

    async assertNoClaimButton() {
        await expect(this.claimButton).not.toBeVisible();
    }

    async claimSingle() {
        await this.claimButton.click();
        await new Toast(this.card.page()).waitForToastWithText("Claimed item");
    }

    async unclaimSingle() {
        await this.unclaimButton.click();
        await new Toast(this.card.page()).waitForToastWithText("Unclaimed item");
    }

    async claimAmount(quantity: number) {
        await this.claimButton.click();
        const modal = new ClaimItemModal(this.card.page());
        await modal
            .visible()
            .then((m) => m.setQuantity(quantity))
            .then((m) => m.submit());
        await new Toast(this.card.page()).waitForToastWithText("Claimed item");
        return this;
    }

    async edit() {
        await this.editButton.click();
        await this.card.page().waitForURL(/\/items\/\d+\/edit/);
        return new EditItemPage(this.card.page());
    }

    async delete(multipleLists = false, type: "this" | "all" = "all") {
        const modal = await this.deleteNoConfirm();
        if (!multipleLists) {
            await modal.submit();
        } else if (type === "this") {
            await modal.thisList();
        } else {
            await modal.allLists();
        }
    }

    async deleteNoConfirm() {
        await this.deleteButton.click();
        return new DeleteItemModal(this.card.page());
    }

    async approve() {
        const name = await this.name.textContent();
        await this.approveButton.click();
        const modal = new Modal(this.card.page(), { modalName: "Please Confirm", submitButtonText: "Confirm" });
        await modal.submit();
        new Toast(this.card.page()).waitForToastWithText(`${name} was approved`);
        return this;
    }

    async deny() {
        const name = await this.name.textContent();
        await this.denyButton.click();
        const modal = new Modal(this.card.page(), { modalName: "Please Confirm", submitButtonText: "Confirm" });
        await modal.submit();
        new Toast(this.card.page()).waitForToastWithText(`${name} was denied`);
        return this;
    }
}
