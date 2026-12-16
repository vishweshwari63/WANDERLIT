package com.wanderlit.admin.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "admin_payment_config")
@Getter
@Setter
@NoArgsConstructor
public class AdminPaymentConfig {

    @Id
    private Long id = 1L;

    @Column(name = "razorpay_enabled", nullable = false)
    private boolean razorpayEnabled = true;

    @Column(name = "razorpay_mode", nullable = false, length = 32)
    private String razorpayMode = "LIVE";

    @Column(name = "stripe_enabled", nullable = false)
    private boolean stripeEnabled = true;

    @Column(name = "stripe_mode", nullable = false, length = 32)
    private String stripeMode = "LIVE";

    @Column(name = "wallet_enabled", nullable = false)
    private boolean walletEnabled = true;

    @Column(name = "gst_auto_calculation", nullable = false)
    private boolean gstAutoCalculation = true;

    @Column(name = "digital_pdf_tax_rate", nullable = false)
    private int digitalPdfTaxRate = 18;

    @Column(name = "physical_paperback_tax_rate", nullable = false)
    private int physicalPaperbackTaxRate = 5;

    @Column(name = "shipping_zone_tax_baseline", nullable = false, length = 160)
    private String shippingZoneTaxBaseline = "Interstate IGST 18% / Intra-state CGST+SGST 9%";

    @Column(name = "guest_checkout", nullable = false)
    private boolean guestCheckout = false;

    @Column(name = "promo_coupon_codes", nullable = false)
    private boolean promoCouponCodes = true;

    @Column(name = "express_one_click_buy", nullable = false)
    private boolean expressOneClickBuy = true;

    @Column(name = "default_shipping_fee", nullable = false, length = 32)
    private String defaultShippingFee = "₹49.00";

    @Column(name = "webhook_endpoint", nullable = false, length = 255)
    private String webhookEndpoint = "https://api.wanderlit.com/webhooks/payments";

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();
}
