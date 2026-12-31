import { uniqueTagNames } from "$lib/tags";
import { client } from "./prisma";

/** Brands to offer for an item. Like tag suggestions, limited to items the user created themselves. */
export const getBrandSuggestions = async (ownerId: string, userId: string) => {
    const brands = await client.itemBrand.findMany({
        select: {
            name: true
        },
        where: {
            item: {
                userId: ownerId,
                createdById: userId
            }
        },
        distinct: ["name"],
        orderBy: {
            name: "asc"
        }
    });
    return uniqueTagNames(brands.map(({ name }) => name));
};
