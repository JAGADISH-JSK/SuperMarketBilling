package com.supermarket.discount;

public class PercentageDiscount implements DiscountStrategy {
    private final double percentage;
    private final String description;

    public PercentageDiscount(double percentage, String description) {
        this.percentage = percentage;
        this.description = description;
    }

    @Override
    public double calculateDiscount(double amount) {
        return amount * (percentage / 100.0);
    }

    @Override
    public String getDescription() {
        return description + " (" + percentage + "%)";
    }
}
