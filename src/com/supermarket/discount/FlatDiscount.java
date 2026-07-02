package com.supermarket.discount;

public class FlatDiscount implements DiscountStrategy {
    private final double amount;
    private final String description;

    public FlatDiscount(double amount, String description) {
        this.amount = amount;
        this.description = description;
    }

    @Override
    public double calculateDiscount(double amount) {
        return Math.min(this.amount, amount);
    }

    @Override
    public String getDescription() {
        return description + " (-$" + amount + ")";
    }
}
