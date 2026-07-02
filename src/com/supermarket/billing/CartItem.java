package com.supermarket.billing;

import com.supermarket.model.Product;

public class CartItem {
    private Product product;
    private int quantity;

    public CartItem(Product product, int quantity) {
        this.product = product;
        setQuantity(quantity);
    }

    public Product getProduct() { return product; }
    public int getQuantity() { return quantity; }
    public void setQuantity(int quantity) {
        if (quantity <= 0) throw new IllegalArgumentException("Quantity must be greater than zero");
        this.quantity = quantity;
    }

    public double getSubtotal() {
        return product.getPrice() * quantity;
    }

    public String toJson() {
        return String.format("{\"product\":%s,\"quantity\":%d,\"subtotal\":%.2f}",
            product.toJson(), quantity, getSubtotal());
    }
}
