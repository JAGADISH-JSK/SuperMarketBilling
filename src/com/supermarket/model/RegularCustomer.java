package com.supermarket.model;

import com.supermarket.discount.DiscountStrategy;
import com.supermarket.discount.PercentageDiscount;

public class RegularCustomer extends Customer {
    public RegularCustomer(String id, String name, int loyaltyPoints) {
        super(id, name, loyaltyPoints);
    }

    @Override
    public DiscountStrategy getDiscountStrategy() {
        if (getLoyaltyPoints() > 100) {
            return new PercentageDiscount(2.0, "Regular Loyalty Discount");
        }
        return null;
    }

    @Override
    public String getCustomerType() {
        return "Regular";
    }
}
