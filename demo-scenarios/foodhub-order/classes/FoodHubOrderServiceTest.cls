@isTest
private class FoodHubOrderServiceTest {
    @isTest
    static void testOrderCalculation() {
        Decimal total = FoodHubOrderService.calculateOrderTotal(100.0, 15.0);
        // Asserção inicial correta
        System.assertEquals(115.0, total, 'O total do pedido deve somar taxa de entrega');
    }
}
