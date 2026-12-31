import type { Prisma } from "$lib/generated/prisma/client";

export const itemTagSelection = {
    select: {
        tag: {
            select: {
                id: true,
                name: true
            }
        }
    },
    orderBy: {
        tag: {
            normalizedName: "asc"
        }
    }
} satisfies Prisma.Item$tagsArgs;

export const itemBrandSelection = {
    select: {
        name: true
    }
} satisfies Prisma.Item$brandArgs;

export const getItemInclusions = (listId?: string) => {
    return {
        lists: {
            select: {
                list: {
                    select: {
                        id: true,
                        ownerId: true,
                        managers: {
                            select: {
                                userId: true
                            }
                        }
                    }
                },
                approved: true,
                displayOrder: true,
                addedBy: {
                    select: {
                        id: true,
                        name: true
                    }
                }
            },
            where: {
                listId
            }
        },
        claims: {
            select: {
                id: true,
                quantity: true,
                purchased: true,
                listId: true,
                claimedBy: {
                    select: {
                        id: true,
                        name: true,
                        UserGroupMembership: {
                            select: {
                                groupId: true
                            }
                        }
                    }
                },
                publicClaimedBy: {
                    select: {
                        id: true,
                        name: true
                    }
                }
            }
        },
        user: {
            select: {
                id: true,
                name: true
            }
        },
        itemPrice: true,
        tags: itemTagSelection,
        brand: itemBrandSelection,
        _count: {
            select: {
                lists: true
            }
        }
    } satisfies Prisma.ItemInclude;
};
