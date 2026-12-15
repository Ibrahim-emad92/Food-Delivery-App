export class ProductBranchDetails {
    id;
    branchId;
    productId;
    price;
    stock;
    isAvailable;
    constructor(data) {
        this.id = data.id;
        this.branchId = data.branchId;
        this.productId = data.productId;
        this.price = data.price ?? 0;
        this.stock = data.stock ?? 0;
        this.isAvailable = data.isAvailable ?? false;
    }
}
