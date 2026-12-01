

export class RestaurantEntity{
    id:number;
    ownerId:number;
    name:string;
    logoURL:string;
    status:string;
    primaryCountry:string;
    createdAt:Date;
    updatedAt:Date;
    statusUpdatedAt:Date


    constructor(data:Partial<RestaurantEntity>){
        this.id=data.id!;
        this.ownerId=data.ownerId!;
        this.name=data.name!;
        this.logoURL=data.logoURL!;
        this.status=data.status!;
        this.primaryCountry=data.primaryCountry!;
        this.createdAt=data.createdAt!;
        this.updatedAt=data.updatedAt!;
        this.statusUpdatedAt=data.statusUpdatedAt!;
    }

}