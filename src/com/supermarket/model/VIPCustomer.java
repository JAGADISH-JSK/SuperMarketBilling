package com.supermarket.model;

import com.supermarket.discount.DiscountStrategy;
import com.supermarket.discount.PercentageDiscount;

public class VIPCustomer extends Customer {
    private double fixedDiscountRate;

    public VIPCustomer(String id, String name, int loyaltyPoints, double fixedDiscountRate) {
        super(id, name, loyaltyPoints);
        this.fixedDiscountRate = fixedDiscountRate;
    }

    public double getFixedDiscountRate() { return fixedDiscountRate; }

    @Override
    public DiscountStrategy getDiscountStrategy() {
        double rate = fixedDiscountRate;
        if (getLoyaltyPoints() > 200) {
            rate += 5.0; // Additional 5% discount for high loyalty
        }
        return new PercentageDiscount(rate, "VIP Tier Discount");
    }

    @Override
    public String getCustomerType() {
        return "VIP";
    }

    @Override
    public String toJson() {
        return String.format("{\"id\":\"%s\",\"name\":\"%s\",\"loyaltyPoints\":%d,\"type\":\"%s\",\"fixedDiscountRate\":%.2f}",
            getId(), getName(), getLoyaltyPoints(), getCustomerType(), fixedDiscountRate);
    }
}
