public class Payments {
    public static void main(String[] args) {
        Payment upi = new UpiPayment();
        Payment card = new CardPayment();
        System.out.println(upi.receipt(236.25));
        System.out.println(card.receipt(236.25));
    }
}

interface Payment {
    double pay(double amount);
    default String receipt(double amount) {
        return getClass().getSimpleName() + " paid Rs." + pay(amount);
    }
}

class UpiPayment implements Payment {
    public double pay(double amount) {
        return amount;
    }
}

class CardPayment implements Payment {
    public double pay(double amount) {
        return amount + 5;
    }
}
