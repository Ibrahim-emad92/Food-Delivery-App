export class CustomerAddress {
    id;
    userId;
    label;
    country;
    city;
    street;
    building;
    apartmentNumber;
    type;
    lat;
    lng;
    isDefault;
    constructor(data) {
        this.id = data.id;
        this.userId = data.userId;
        this.label = data.label;
        this.country = data.country;
        this.city = data.city;
        this.street = data.street;
        this.building = data.building ?? null;
        this.apartmentNumber = data.apartmentNumber ?? null;
        this.type = data.type;
        this.lat = data.lat;
        this.lng = data.lng;
        this.isDefault = data.isDefault;
    }
}
