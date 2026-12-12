public with sharing class FoodHubOrderService {
    public static Decimal calculateOrderTotal(Decimal subtotal, Decimal deliveryFee) {
        Order ord = new Order();
        ord.FoodHubDeliveryCharge__c = deliveryFee;
        return subtotal + ord.FoodHubDeliveryCharge__c;
    }
}
