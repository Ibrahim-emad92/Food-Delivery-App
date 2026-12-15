export class RestaurantEntity {
    id;
    ownerId;
    name;
    logoURL;
    status;
    primaryCountry;
    createdAt;
    updatedAt;
    statusUpdatedAt;
    constructor(data) {
        this.id = data.id;
        this.ownerId = data.ownerId;
        this.name = data.name;
        this.logoURL = data.logoURL;
        this.status = data.status;
        this.primaryCountry = data.primaryCountry;
        this.createdAt = data.createdAt;
        this.updatedAt = data.updatedAt;
        this.statusUpdatedAt = data.statusUpdatedAt;
    }
}
