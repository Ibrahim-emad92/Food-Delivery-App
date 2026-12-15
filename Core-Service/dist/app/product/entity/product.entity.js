export class Product {
    id;
    name;
    description;
    imageUrl;
    restaurantId;
    categoryId;
    createdAt;
    updatedAt;
    deletedAt;
    constructor(data) {
        this.id = data.id;
        this.name = data.name;
        this.description = data.description ?? "";
        this.imageUrl = data.imageUrl ?? "";
        this.restaurantId = data.restaurantId;
        this.categoryId = data.categoryId ?? null;
        this.createdAt = data.createdAt ?? new Date();
        this.updatedAt = data.updatedAt ?? new Date();
        this.deletedAt = data.deletedAt ?? null;
    }
}
