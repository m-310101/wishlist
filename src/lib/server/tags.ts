import { normalizeTagName } from "$lib/tags";
import { client } from "./prisma";

/** Returns the IDs of the owner's tags with the given names, creating the ones that don't exist yet */
export const getOrCreateTags = async (ownerId: string, names: string[]) => {
    const tags = await client.$transaction(
        names.map((name) => {
            const normalizedName = normalizeTagName(name);
            return client.tag.upsert({
                select: {
                    id: true
                },
                where: {
                    ownerId_normalizedName: {
                        ownerId,
                        normalizedName
                    }
                },
                update: {},
                create: {
                    ownerId,
                    name,
                    normalizedName
                }
            });
        })
    );
    return tags.map(({ id }) => id);
};

/**
 * Names of the owner's tags to offer when tagging an item. Limited to items the user created themselves,
 * otherwise the names could reveal surprise suggestions or lists the user can't see.
 */
export const getTagSuggestions = async (ownerId: string, userId: string) => {
    const tags = await client.tag.findMany({
        select: {
            name: true
        },
        where: {
            ownerId,
            items: {
                some: {
                    item: {
                        createdById: userId
                    }
                }
            }
        },
        orderBy: {
            normalizedName: "asc"
        }
    });
    return tags.map(({ name }) => name);
};
