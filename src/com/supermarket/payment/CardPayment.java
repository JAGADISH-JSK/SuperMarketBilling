package com.supermarket.payment;

public class CardPayment implements PaymentMethod {
    private String cardNumber;
    private String cardHolder;

    public CardPayment(String cardNumber, String cardHolder) {
        this.cardNumber = cardNumber;
        this.cardHolder = cardHolder;
    }

    @Override
    public boolean processPayment(double amount) {
        return cardNumber != null && cardNumber.replace(" ", "").length() >= 12;
    }

    @Override
    public String getMethodName() {
        String num = cardNumber.replace(" ", "");
        return "Card (*" + (num.length() > 4 ? num.substring(num.length() - 4) : num) + ")";
    }
}
