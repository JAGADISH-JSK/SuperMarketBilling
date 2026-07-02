package com.supermarket.model;

import com.supermarket.discount.DiscountStrategy;

public abstract class Customer {
    private String id;
    private String name;
    private int loyaltyPoints;

    public Customer(String id, String name, int loyaltyPoints) {
        this.id = id;
        this.name = name;
        this.loyaltyPoints = loyaltyPoints;
    }

    public String getId() { return id; }
    public String getName() { return name; }
    public int getLoyaltyPoints() { return loyaltyPoints; }

    public void addLoyaltyPoints(int points) {
        this.loyaltyPoints += points;
    }

    public abstract DiscountStrategy getDiscountStrategy();
    public abstract String getCustomerType();

    public String toJson() {
        return String.format("{\"id\":\"%s\",\"name\":\"%s\",\"loyaltyPoints\":%d,\"type\":\"%s\"}",
            id, name, loyaltyPoints, getCustomerType());
    }
}
