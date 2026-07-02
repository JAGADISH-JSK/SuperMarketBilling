package com.supermarket.discount;

public interface DiscountStrategy {
    double calculateDiscount(double amount);
    String getDescription();
}
