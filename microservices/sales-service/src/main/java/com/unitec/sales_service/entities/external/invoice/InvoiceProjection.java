package com.unitec.sales_service.entities.external.invoice;

import java.time.LocalDateTime;

// ✅ Record de Java - Inmutable y compacto
public record InvoiceProjection(
    Long id,
    Long clientId,
    Double total,
    LocalDateTime createdAt
) {}
