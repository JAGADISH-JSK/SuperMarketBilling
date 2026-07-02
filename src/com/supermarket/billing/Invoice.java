package com.supermarket.billing;

import com.supermarket.model.Customer;
import com.supermarket.payment.PaymentMethod;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

public class Invoice {
    private static int idCounter = 1000;
    private final String invoiceId;
    private final Customer customer;
    private final List<CartItem> items;
    private final double subtotal;
    private final double discountAmount;
    private final double taxAmount;
    private final double total;
    private final PaymentMethod paymentMethod;
    private final LocalDateTime timestamp;

    public Invoice(Customer customer, List<CartItem> items, double discountAmount, double taxAmount, PaymentMethod paymentMethod) {
        this.invoiceId = "INV-" + (++idCounter);
        this.customer = customer;
        this.items = items;
        this.paymentMethod = paymentMethod;
        this.timestamp = LocalDateTime.now();

        double sub = 0;
        for (CartItem item : items) {
            sub += item.getSubtotal();
        }
        this.subtotal = sub;
        this.discountAmount = discountAmount;
        this.taxAmount = taxAmount;
        this.total = (sub - discountAmount) + taxAmount;
    }

    public String getInvoiceId() { return invoiceId; }
    public Customer getCustomer() { return customer; }
    public List<CartItem> getItems() { return items; }
    public double getSubtotal() { return subtotal; }
    public double getDiscountAmount() { return discountAmount; }
    public double getTaxAmount() { return taxAmount; }
    public double getTotal() { return total; }
    public PaymentMethod getPaymentMethod() { return paymentMethod; }
    public LocalDateTime getTimestamp() { return timestamp; }

    public String toJson() {
        StringBuilder itemsJson = new StringBuilder("[");
        for (int i = 0; i < items.size(); i++) {
            itemsJson.append(items.get(i).toJson());
            if (i < items.size() - 1) itemsJson.append(",");
        }
        itemsJson.append("]");

        String customerJson = (customer != null) ? customer.toJson() : "null";
        String payMethodName = (paymentMethod != null) ? paymentMethod.getMethodName() : "N/A";

        return String.format("{\"invoiceId\":\"%s\",\"customer\":%s,\"items\":%s,\"subtotal\":%.2f,\"discountAmount\":%.2f,\"taxAmount\":%.2f,\"total\":%.2f,\"paymentMethod\":\"%s\",\"timestamp\":\"%s\"}",
            invoiceId, customerJson, itemsJson.toString(), subtotal, discountAmount, taxAmount, total, payMethodName,
            timestamp.format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
    }
}
