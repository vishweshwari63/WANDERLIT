package com.wanderlit.admin.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "admin_orders")
@Getter
@Setter
@NoArgsConstructor
public class AdminOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "order_code", nullable = false, unique = true, length = 40)
    private String orderCode;

    @Column(name = "book_title", nullable = false, length = 200)
    private String bookTitle;

    @Column(name = "reader_name", nullable = false, length = 150)
    private String readerName;

    @Column(name = "reader_email", nullable = false, length = 255)
    private String readerEmail;

    @Column(name = "format_label", nullable = false, length = 64)
    private String formatLabel;

    @Column(name = "amount_cents", nullable = false)
    private long amountCents;

    @Column(nullable = false, length = 12)
    private String currency = "INR";

    @Column(name = "payment_status", nullable = false, length = 32)
    private String paymentStatus;

    @Column(name = "fulfillment_status", nullable = false, length = 40)
    private String fulfillmentStatus;

    @Column(name = "tracking_number", length = 80)
    private String trackingNumber;

    @Column(name = "ordered_at", nullable = false)
    private Instant orderedAt = Instant.now();
}
