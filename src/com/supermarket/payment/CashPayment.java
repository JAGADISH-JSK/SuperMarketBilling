package com.supermarket.payment;

public class CashPayment implements PaymentMethod {
    private double cashTendered;

    public CashPayment(double cashTendered) {
        this.cashTendered = cashTendered;
    }

    @Override
    public boolean processPayment(double amount) {
        return cashTendered >= amount;
    }

    @Override
    public String getMethodName() {
        return "Cash";
    }

    public double getChange(double amount) {
        return Math.max(0.0, cashTendered - amount);
    }
}
