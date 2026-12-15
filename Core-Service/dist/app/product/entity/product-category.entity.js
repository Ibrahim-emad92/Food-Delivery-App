export class ProductCategory {
    id;
    restaurantId;
    name;
    createdAt;
    updatedAt;
    constructor(data) {
        this.id = data.id;
        this.restaurantId = data.restaurantId;
        this.name = data.name;
        this.createdAt = data.createdAt ?? new Date();
        this.updatedAt = data.updatedAt ?? new Date();
    }
}
