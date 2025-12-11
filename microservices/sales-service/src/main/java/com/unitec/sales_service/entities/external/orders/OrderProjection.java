package com.unitec.sales_service.entities.external.orders;

import java.time.LocalDateTime;

public record OrderProjection(
    Long id,
    Long clientId,
    LocalDateTime completedDate
) {}
