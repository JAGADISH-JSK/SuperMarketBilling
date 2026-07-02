package com.supermarket.payment;

public interface PaymentMethod {
    boolean processPayment(double amount);
    String getMethodName();
}
